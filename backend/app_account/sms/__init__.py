from django.conf import settings

from app_account.sms.base import SmsGatewayError
from app_account.sms import kavenegar, mock


def send_login_otp(*, phone: str, code: str) -> None:
    if getattr(settings, "SMS_GATEWAY_MOCK", True):
        mock.send_login_otp(phone=phone, code=code)
        return
    kavenegar.send_login_otp(phone=phone, code=code)


__all__ = ["SmsGatewayError", "send_login_otp"]
