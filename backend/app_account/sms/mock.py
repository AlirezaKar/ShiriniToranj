import logging

from django.conf import settings

from app_account.sms.base import SmsGatewayError

logger = logging.getLogger(__name__)


def send_login_otp(*, phone: str, code: str) -> None:
    if not getattr(settings, "SMS_GATEWAY_MOCK", True):
        raise SmsGatewayError("Mock SMS gateway is disabled.")
    logger.info("[SMS MOCK] login OTP to %s: %s", phone, code)
