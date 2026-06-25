from __future__ import annotations

import logging

from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.utils import timezone

from app_order.emails.base import OrderEmailError, build_order_context, get_recipient
from app_order.emails.templates import render_order_email
from app_order.models import Order

logger = logging.getLogger(__name__)


def _send_email(*, recipient: str, subject: str, text_body: str, html_body: str) -> None:
    message = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        to=[recipient],
    )
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


@transaction.atomic
def send_order_submitted(order: Order) -> None:
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.submitted_email_sent_at:
        return

    try:
        recipient = get_recipient(order)
        context = build_order_context(order)
        subject, text_body, html_body = render_order_email("order_submitted", context)
        _send_email(
            recipient=recipient,
            subject=subject,
            text_body=text_body,
            html_body=html_body,
        )
    except Exception:
        logger.exception("Failed to send order submitted email for order %s", order.id)
        return

    order.submitted_email_sent_at = timezone.now()
    order.save(update_fields=["submitted_email_sent_at"])


@transaction.atomic
def send_order_paid(order: Order, *, payment_ref: str | None = None) -> None:
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.paid_email_sent_at:
        return

    try:
        recipient = get_recipient(order)
        context = build_order_context(order, payment_ref=payment_ref)
        subject, text_body, html_body = render_order_email("order_paid", context)
        _send_email(
            recipient=recipient,
            subject=subject,
            text_body=text_body,
            html_body=html_body,
        )
    except Exception:
        logger.exception("Failed to send order paid email for order %s", order.id)
        return

    order.paid_email_sent_at = timezone.now()
    order.save(update_fields=["paid_email_sent_at"])


__all__ = ["OrderEmailError", "send_order_paid", "send_order_submitted"]
