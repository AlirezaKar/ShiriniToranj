from __future__ import annotations

from django.conf import settings

from app_order.models import Order, OrderItem


class OrderEmailError(Exception):
    pass


def get_recipient(order: Order) -> str:
    email = (getattr(order.user, "email", None) or "").strip()
    if not email:
        raise OrderEmailError(f"Order {order.id}: user has no email.")
    return email


def format_toman(amount: int) -> str:
    return f"{amount:,}".replace(",", "٬")


def format_order_item_quantity(item: OrderItem) -> str:
    if item.unit_type == "weight":
        if item.weight_option_label:
            return f"{item.weight_option_label} ({item.quantity} گرم)"
        return f"{item.quantity} گرم"
    return f"{item.quantity} عدد"


def build_order_context(order: Order, *, payment_ref: str | None = None) -> dict:
    order = (
        Order.objects.select_related("user", "address")
        .prefetch_related("items__product")
        .get(pk=order.pk)
    )
    address = order.address
    items = [
        {
            "title": item.product.title,
            "quantity_label": format_order_item_quantity(item),
            "line_total": format_toman(item.line_total),
        }
        for item in order.items.all()
    ]

    return {
        "shop_name": settings.SHOP_NAME,
        "shop_support_email": settings.SHOP_SUPPORT_EMAIL,
        "shop_support_phone": settings.SHOP_SUPPORT_PHONE,
        "shop_support_address": settings.SHOP_SUPPORT_ADDRESS,
        "shop_support_hours": settings.SHOP_SUPPORT_HOURS,
        "shop_support_response": settings.SHOP_SUPPORT_RESPONSE,
        "orders_url": f"{settings.FRONTEND_URL.rstrip('/')}/orders",
        "order_id": order.id,
        "order_created_at": order.created_at,
        "order_total": format_toman(order.total_price),
        "customer_name": order.user.get_full_name().strip() or order.user.username,
        "customer_notes": order.customer_notes,
        "payment_ref": payment_ref,
        "items": items,
        "address": {
            "title": address.title,
            "receiver_name": address.receiver_name,
            "receiver_phone": address.receiver_phone,
            "province": address.province,
            "city": address.city,
            "postal_code": address.postal_code,
            "postal_address": address.postal_address,
        },
    }
