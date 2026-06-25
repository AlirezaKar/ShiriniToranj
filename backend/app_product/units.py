"""Product unit helpers — weight products use grams for stock/quantity, price per kg."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app_product.models import Product

WEIGHT_STEP_GRAMS = 250


def is_weight_product(product: Product) -> bool:
    return product.unit_type == product.UnitType.WEIGHT


def line_total_for_product(product: Product, quantity: int) -> int:
    """quantity: pieces for piece products, grams for weight products."""
    if is_weight_product(product):
        return (product.final_price * quantity) // 1000
    return product.final_price * quantity


def stock_error_message(product: Product) -> str:
    if is_weight_product(product):
        kg = product.stock / 1000
        if product.stock >= 1000 and product.stock % 1000 == 0:
            label = f"{int(kg)} کیلو"
        else:
            label = f"{kg:.2f}".rstrip("0").rstrip(".") + " کیلو"
        return f"حداکثر موجودی این محصول {label} است."
    return f"حداکثر موجودی این محصول {product.stock} عدد است."


def validate_cart_quantity(product: Product, quantity: int) -> str | None:
    if quantity < 1:
        return "مقدار نامعتبر است."
    if is_weight_product(product):
        if quantity % WEIGHT_STEP_GRAMS != 0:
            return f"مقدار باید مضربی از {WEIGHT_STEP_GRAMS / 1000:g} کیلو باشد."
        if quantity > product.stock:
            return stock_error_message(product)
        return None
    if quantity > product.stock:
        return stock_error_message(product)
    return None
