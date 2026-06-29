from __future__ import annotations

import uuid
from datetime import timedelta

from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone

from app_account.models import PasswordResetChallenge, User
from app_account.otp import (
    MAX_ATTEMPTS,
    OTP_TTL_SECONDS,
    RESEND_COOLDOWN_SECONDS,
    OtpChallengeNotFoundError,
    OtpExpiredError,
    OtpInvalidError,
    OtpLockedError,
    OtpResendTooSoonError,
    generate_otp,
)

__all__ = [
    "create_reset_challenge",
    "verify_reset_challenge",
    "reset_challenge_payload",
    "mask_email",
]


def mask_email(email: str) -> str:
    if "@" not in email:
        return email
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        masked_local = local[0] + "*"
    else:
        masked_local = f"{local[0]}***{local[-1]}"
    return f"{masked_local}@{domain}"


def reset_challenge_payload(challenge: PasswordResetChallenge, *, plain_code: str | None = None) -> dict:
    from django.conf import settings

    email = challenge.user.email or challenge.user.username
    payload = {
        "challenge_id": str(challenge.id),
        "email_masked": mask_email(email),
        "expires_in": OTP_TTL_SECONDS,
    }
    if (
        plain_code
        and settings.DEBUG
        and getattr(settings, "EMAIL_GATEWAY_MOCK", True)
    ):
        payload["debug_code"] = plain_code
    return payload


def _seconds_since_last_reset_challenge(user: User) -> float | None:
    last = (
        PasswordResetChallenge.objects.filter(user=user)
        .order_by("-created_at")
        .values_list("created_at", flat=True)
        .first()
    )
    if not last:
        return None
    return (timezone.now() - last).total_seconds()


def assert_reset_resend_allowed(user: User) -> None:
    elapsed = _seconds_since_last_reset_challenge(user)
    if elapsed is not None and elapsed < RESEND_COOLDOWN_SECONDS:
        raise OtpResendTooSoonError("لطفاً چند ثانیه دیگر دوباره تلاش کنید.")


@transaction.atomic
def create_reset_challenge(user: User) -> tuple[PasswordResetChallenge, str]:
    assert_reset_resend_allowed(user)

    PasswordResetChallenge.objects.filter(
        user=user,
        consumed_at__isnull=True,
    ).update(consumed_at=timezone.now())

    plain_code = generate_otp()
    challenge = PasswordResetChallenge.objects.create(
        user=user,
        code_hash=make_password(plain_code),
        expires_at=timezone.now() + timedelta(seconds=OTP_TTL_SECONDS),
    )
    return challenge, plain_code


def _get_active_reset_challenge(challenge_id: uuid.UUID) -> PasswordResetChallenge:
    try:
        challenge = PasswordResetChallenge.objects.select_for_update().get(pk=challenge_id)
    except PasswordResetChallenge.DoesNotExist:
        raise OtpChallengeNotFoundError("کد بازیابی نامعتبر است.")

    if challenge.consumed_at is not None:
        raise OtpInvalidError("کد بازیابی نامعتبر است.")

    if challenge.expires_at <= timezone.now():
        raise OtpExpiredError("کد بازیابی منقضی شده است.")

    if challenge.attempts >= MAX_ATTEMPTS:
        raise OtpLockedError("تعداد تلاش‌ها بیش از حد مجاز است. دوباره درخواست دهید.")

    return challenge


@transaction.atomic
def verify_reset_challenge(challenge_id: uuid.UUID, code: str) -> User:
    challenge = _get_active_reset_challenge(challenge_id)

    if not check_password(code.strip(), challenge.code_hash):
        challenge.attempts += 1
        challenge.save(update_fields=["attempts"])
        if challenge.attempts >= MAX_ATTEMPTS:
            raise OtpLockedError("تعداد تلاش‌ها بیش از حد مجاز است. دوباره درخواست دهید.")
        raise OtpInvalidError("کد بازیابی اشتباه است.")

    challenge.consumed_at = timezone.now()
    challenge.save(update_fields=["consumed_at"])
    return challenge.user
