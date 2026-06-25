from __future__ import annotations

import secrets
import uuid
from datetime import timedelta

from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone

from app_account.models import LoginOtpChallenge, User

OTP_TTL_SECONDS = 300
MAX_ATTEMPTS = 5
RESEND_COOLDOWN_SECONDS = 60


class OtpError(Exception):
    """Base OTP error with a user-facing Persian message."""

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


class OtpExpiredError(OtpError):
    pass


class OtpInvalidError(OtpError):
    pass


class OtpLockedError(OtpError):
    pass


class OtpResendTooSoonError(OtpError):
    pass


class OtpChallengeNotFoundError(OtpError):
    pass


def mask_phone(phone: str) -> str:
    if len(phone) < 7:
        return phone
    return f"{phone[:4]}***{phone[-4:]}"


def generate_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def _seconds_since_last_challenge(user: User) -> float | None:
    last = (
        LoginOtpChallenge.objects.filter(user=user)
        .order_by("-created_at")
        .values_list("created_at", flat=True)
        .first()
    )
    if not last:
        return None
    return (timezone.now() - last).total_seconds()


def assert_resend_allowed(user: User) -> None:
    elapsed = _seconds_since_last_challenge(user)
    if elapsed is not None and elapsed < RESEND_COOLDOWN_SECONDS:
        raise OtpResendTooSoonError(
            "لطفاً چند ثانیه دیگر دوباره تلاش کنید."
        )


@transaction.atomic
def create_challenge(user: User) -> tuple[LoginOtpChallenge, str]:
    assert_resend_allowed(user)

    LoginOtpChallenge.objects.filter(
        user=user,
        consumed_at__isnull=True,
    ).update(consumed_at=timezone.now())

    plain_code = generate_otp()
    challenge = LoginOtpChallenge.objects.create(
        user=user,
        code_hash=make_password(plain_code),
        expires_at=timezone.now() + timedelta(seconds=OTP_TTL_SECONDS),
    )
    return challenge, plain_code


def get_active_challenge(challenge_id: uuid.UUID) -> LoginOtpChallenge:
    try:
        challenge = LoginOtpChallenge.objects.select_for_update().get(pk=challenge_id)
    except LoginOtpChallenge.DoesNotExist:
        raise OtpChallengeNotFoundError("کد تأیید نامعتبر است.")

    if challenge.consumed_at is not None:
        raise OtpInvalidError("کد تأیید نامعتبر است.")

    if challenge.expires_at <= timezone.now():
        raise OtpExpiredError("کد تأیید منقضی شده است.")

    if challenge.attempts >= MAX_ATTEMPTS:
        raise OtpLockedError("تعداد تلاش‌ها بیش از حد مجاز است. دوباره وارد شوید.")

    return challenge


@transaction.atomic
def verify_challenge(challenge_id: uuid.UUID, code: str) -> User:
    challenge = get_active_challenge(challenge_id)

    if not check_password(code.strip(), challenge.code_hash):
        challenge.attempts += 1
        challenge.save(update_fields=["attempts"])
        if challenge.attempts >= MAX_ATTEMPTS:
            raise OtpLockedError("تعداد تلاش‌ها بیش از حد مجاز است. دوباره وارد شوید.")
        raise OtpInvalidError("کد تأیید اشتباه است.")

    challenge.consumed_at = timezone.now()
    challenge.save(update_fields=["consumed_at"])
    return challenge.user


@transaction.atomic
def resend_challenge(challenge_id: uuid.UUID) -> tuple[LoginOtpChallenge, str]:
    try:
        old = LoginOtpChallenge.objects.select_for_update().get(pk=challenge_id)
    except LoginOtpChallenge.DoesNotExist:
        raise OtpChallengeNotFoundError("کد تأیید نامعتبر است.")

    if old.consumed_at is not None:
        raise OtpInvalidError("کد تأیید نامعتبر است.")

    return create_challenge(old.user)
