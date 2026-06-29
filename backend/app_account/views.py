import uuid

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from app_account.models import Address
from app_account.otp import (
    OTP_TTL_SECONDS,
    OtpError,
    OtpResendTooSoonError,
    create_challenge,
    mask_phone,
    resend_challenge,
    verify_challenge,
)
from app_account.serializers import AddressCreateSerializer, AddressSerializer
from app_account.password_reset import (
    create_reset_challenge,
    reset_challenge_payload,
    verify_reset_challenge,
)
from app_account.email import send_password_reset_email
from app_account.sms import SmsGatewayError, send_login_otp
from app_account.validators import validate_email_address, validate_iran_mobile

User = get_user_model()


class AddressListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user).order_by("-is_default", "-created_at")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return AddressCreateSerializer
        return AddressSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AddressSerializer

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return AddressCreateSerializer
        return AddressSerializer


def user_payload(user: User) -> dict:
    return {
        "id": user.id,
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "is_superuser": user.is_superuser,
    }


def issue_auth_token(user: User) -> Response:
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_payload(user)})


def otp_challenge_payload(challenge, *, plain_code: str | None = None) -> dict:
    payload = {
        "requires_otp": True,
        "challenge_id": str(challenge.id),
        "phone_masked": mask_phone(challenge.user.phone_number or ""),
        "expires_in": OTP_TTL_SECONDS,
    }
    if (
        plain_code
        and settings.DEBUG
        and getattr(settings, "SMS_GATEWAY_MOCK", True)
    ):
        payload["debug_code"] = plain_code
    return payload


def start_login_otp(user: User) -> Response:
    if not user.phone_number:
        return Response(
            {"detail": "شماره موبایل در حساب شما ثبت نشده است."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        challenge, plain_code = create_challenge(user)
        send_login_otp(phone=user.phone_number, code=plain_code)
    except OtpResendTooSoonError as exc:
        return Response({"detail": exc.message}, status=status.HTTP_429_TOO_MANY_REQUESTS)
    except SmsGatewayError:
        return Response(
            {"detail": "ارسال پیامک با خطا مواجه شد. لطفاً بعداً تلاش کنید."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return Response(otp_challenge_payload(challenge, plain_code=plain_code))


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")
        if not username or not password:
            return Response(
                {"detail": "نام کاربری و رمز عبور الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response(
                {"detail": "نام کاربری یا رمز عبور اشتباه است."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.requires_login_otp():
            return issue_auth_token(user)

        return start_login_otp(user)


class VerifyOtpView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        challenge_id_raw = str(request.data.get("challenge_id", "")).strip()
        code = str(request.data.get("code", "")).strip()

        if not challenge_id_raw or not code:
            return Response(
                {"detail": "کد تأیید الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            challenge_id = uuid.UUID(challenge_id_raw)
        except ValueError:
            return Response(
                {"detail": "کد تأیید نامعتبر است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = verify_challenge(challenge_id, code)
        except OtpError as exc:
            status_code = status.HTTP_400_BAD_REQUEST
            if isinstance(exc, OtpResendTooSoonError):
                status_code = status.HTTP_429_TOO_MANY_REQUESTS
            return Response({"detail": exc.message}, status=status_code)

        return issue_auth_token(user)


class ResendOtpView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        challenge_id_raw = str(request.data.get("challenge_id", "")).strip()
        if not challenge_id_raw:
            return Response(
                {"detail": "شناسه تأیید الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            challenge_id = uuid.UUID(challenge_id_raw)
        except ValueError:
            return Response(
                {"detail": "کد تأیید نامعتبر است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            challenge, plain_code = resend_challenge(challenge_id)
            send_login_otp(phone=challenge.user.phone_number, code=plain_code)
        except OtpError as exc:
            status_code = status.HTTP_400_BAD_REQUEST
            if isinstance(exc, OtpResendTooSoonError):
                status_code = status.HTTP_429_TOO_MANY_REQUESTS
            return Response({"detail": exc.message}, status=status_code)
        except SmsGatewayError:
            return Response(
                {"detail": "ارسال پیامک با خطا مواجه شد. لطفاً بعداً تلاش کنید."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(otp_challenge_payload(challenge, plain_code=plain_code))


def find_user_for_password_reset(identifier: str) -> User | None:
    identifier = identifier.strip()
    if not identifier:
        return None
    if "@" in identifier:
        return User.objects.filter(email__iexact=identifier, is_active=True).first()
    return User.objects.filter(username__iexact=identifier, is_active=True).first()


class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        identifier = str(request.data.get("email", "") or request.data.get("identifier", "")).strip()
        if not identifier:
            return Response(
                {"detail": "ایمیل یا نام کاربری الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = find_user_for_password_reset(identifier)
        if not user:
            return Response(
                {"detail": "حسابی با این مشخصات یافت نشد."},
                status=status.HTTP_404_NOT_FOUND,
            )

        destination = user.email or user.username
        try:
            challenge, plain_code = create_reset_challenge(user)
            send_password_reset_email(email=destination, code=plain_code)
        except OtpResendTooSoonError as exc:
            return Response({"detail": exc.message}, status=status.HTTP_429_TOO_MANY_REQUESTS)

        payload = reset_challenge_payload(challenge, plain_code=plain_code)
        payload["detail"] = "کد بازیابی ارسال شد."
        return Response(payload)


class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        challenge_id_raw = str(request.data.get("challenge_id", "")).strip()
        code = str(request.data.get("code", "")).strip()
        new_password = str(request.data.get("new_password", ""))
        confirm_password = str(request.data.get("confirm_password", ""))

        if not challenge_id_raw or not code or not new_password:
            return Response(
                {"detail": "کد بازیابی و رمز عبور جدید الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if new_password != confirm_password:
            return Response(
                {"detail": "رمز عبور و تکرار آن یکسان نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(new_password) < 8:
            return Response(
                {"detail": "رمز عبور باید حداقل ۸ کاراکتر باشد."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            challenge_id = uuid.UUID(challenge_id_raw)
        except ValueError:
            return Response(
                {"detail": "درخواست بازیابی نامعتبر است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = verify_reset_challenge(challenge_id, code)
        except OtpError as exc:
            status_code = status.HTTP_400_BAD_REQUEST
            if isinstance(exc, OtpResendTooSoonError):
                status_code = status.HTTP_429_TOO_MANY_REQUESTS
            return Response({"detail": exc.message}, status=status_code)

        user.set_password(new_password)
        user.save(update_fields=["password"])
        Token.objects.filter(user=user).delete()

        return Response({"detail": "رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید."})


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")
        first_name = request.data.get("first_name", "").strip()
        last_name = request.data.get("last_name", "").strip()
        phone_raw = request.data.get("phone_number", "")
        email_raw = request.data.get("email", "")

        if not username or not password:
            return Response(
                {"detail": "نام کاربری و رمز عبور الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not str(phone_raw).strip():
            return Response(
                {"detail": "شماره موبایل الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            phone_number = validate_iran_mobile(str(phone_raw))
            email = validate_email_address(str(email_raw))
        except DjangoValidationError as exc:
            return Response(
                {"detail": exc.messages[0] if exc.messages else str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(username=username).exists():
            return Response(
                {"detail": "این نام کاربری قبلاً ثبت شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if User.objects.filter(phone_number=phone_number).exists():
            return Response(
                {"detail": "این شماره موبایل قبلاً ثبت شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {"detail": "این ایمیل قبلاً ثبت شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            phone_number=phone_number,
            email=email,
        )
        token = Token.objects.create(user=user)
        return Response(
            {"token": token.key, "user": user_payload(user)},
            status=status.HTTP_201_CREATED,
        )


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"detail": "خروج انجام شد."})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone_number": user.phone_number,
                "is_superuser": user.is_superuser,
            }
        )

    def patch(self, request):
        user = request.user
        phone_raw = request.data.get("phone_number")
        email_raw = request.data.get("email")
        update_fields: list[str] = []

        if phone_raw is None and email_raw is None:
            return Response(
                {"detail": "فیلدی برای به‌روزرسانی ارسال نشده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if phone_raw is not None:
            if user.phone_number:
                return Response(
                    {"detail": "شماره موبایل قبلاً ثبت شده و قابل تغییر نیست."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            try:
                phone_number = validate_iran_mobile(str(phone_raw))
            except DjangoValidationError as exc:
                return Response(
                    {"detail": exc.messages[0] if exc.messages else str(exc)},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if User.objects.filter(phone_number=phone_number).exclude(pk=user.pk).exists():
                return Response(
                    {"detail": "این شماره موبایل قبلاً ثبت شده است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user.phone_number = phone_number
            update_fields.append("phone_number")

        if email_raw is not None:
            if user.email:
                return Response(
                    {"detail": "ایمیل قبلاً ثبت شده و قابل تغییر نیست."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            try:
                email = validate_email_address(str(email_raw))
            except DjangoValidationError as exc:
                return Response(
                    {"detail": exc.messages[0] if exc.messages else str(exc)},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
                return Response(
                    {"detail": "این ایمیل قبلاً ثبت شده است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user.email = email
            update_fields.append("email")

        if update_fields:
            user.save(update_fields=update_fields)

        return Response(
            {
                "id": user.id,
                "username": user.username,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone_number": user.phone_number,
                "is_superuser": user.is_superuser,
            }
        )


class MeCourseEnrollmentsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from app_content.models import CourseEnrollment

        slugs = list(
            CourseEnrollment.objects.filter(user=request.user)
            .select_related("course")
            .order_by("-enrolled_at")
            .values_list("course__slug", flat=True)
        )
        return Response({"slugs": slugs, "count": len(slugs)})
