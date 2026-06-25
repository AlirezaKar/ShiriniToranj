import re

from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _

IRAN_MOBILE_RE = re.compile(r"^09\d{9}$")


def normalize_phone(raw: str) -> str:
    """Strip spaces/dashes and return digits-only Iranian mobile."""
    return re.sub(r"\D", "", (raw or "").strip())


def validate_iran_mobile(raw: str) -> str:
    phone = normalize_phone(raw)
    if not IRAN_MOBILE_RE.match(phone):
        raise ValidationError(_("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."))
    return phone


def normalize_email(raw: str) -> str:
    return (raw or "").strip().lower()


def validate_email_address(raw: str) -> str:
    from django.core.validators import validate_email

    email = normalize_email(raw)
    if not email:
        raise ValidationError(_("ایمیل الزامی است."))
    validate_email(email)
    return email
