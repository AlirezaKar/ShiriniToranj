"""Inventory updates when an order is paid successfully."""

from __future__ import annotations

from django.db.models import F

from app_order.models import CartItem, Order
from app_product.models import Product


class InsufficientStockError(Exception):
    def __init__(self, message: str = "موجودی کافی نیست."):
        self.message = message
        super().__init__(message)


def fulfill_order_stock(order: Order) -> None:
    """Decrease product stock by each order line quantity (pieces or grams)."""
    for order_item in order.items.all():
        product = Product.objects.select_for_update().get(pk=order_item.product_id)
        if product.stock < order_item.quantity:
            raise InsufficientStockError(f"موجودی «{product.title}» کافی نیست.")
        Product.objects.filter(pk=product.pk).update(stock=F("stock") - order_item.quantity)


def clear_cart_for_order(order: Order) -> None:
    product_ids = list(order.items.values_list("product_id", flat=True))
    if not product_ids:
        return
    CartItem.objects.filter(cart__user=order.user, product_id__in=product_ids).delete()


def complete_paid_order(order: Order, *, payment_ref: str | None = None) -> None:
    """Mark order paid, deduct stock, and remove purchased lines from the user's cart."""
    if order.is_paid:
        return
    fulfill_order_stock(order)
    order.is_paid = True
    order.status = Order.Status.PROCESSING
    order.save(update_fields=["is_paid", "status"])
    clear_cart_for_order(order)

    from app_order.emails import send_order_paid

    send_order_paid(order, payment_ref=payment_ref)
