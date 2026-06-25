from django.contrib import admin

from app_order.models import Cart, CartItem, Order, OrderItem


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    fields = ("product", "weight_option", "quantity")
    autocomplete_fields = ("product", "weight_option")


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("user", "created_at", "updated_at")
    search_fields = ("user__phone_number", "user__first_name", "user__last_name")
    inlines = [CartItemInline]


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ("cart", "product", "weight_option", "quantity")
    list_filter = ("product__unit_type",)
    search_fields = ("cart__user__phone_number", "product__title")
    autocomplete_fields = ("cart", "product", "weight_option")


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = (
        "product",
        "price",
        "quantity",
        "unit_type",
        "weight_option_label",
        "pieces_per_kg",
    )
    readonly_fields = (
        "product",
        "price",
        "quantity",
        "unit_type",
        "weight_option_label",
        "pieces_per_kg",
    )


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "status",
        "total_price",
        "is_paid",
        "submitted_email_sent_at",
        "paid_email_sent_at",
        "created_at",
    )
    list_filter = ("status", "is_paid")
    search_fields = ("user__phone_number", "tracking_code", "authority")
    readonly_fields = ("created_at", "submitted_email_sent_at", "paid_email_sent_at")
    fields = (
        "user",
        "address",
        "status",
        "total_price",
        "customer_notes",
        "tracking_code",
        "authority",
        "is_paid",
        "submitted_email_sent_at",
        "paid_email_sent_at",
        "created_at",
    )
    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "order",
        "product",
        "weight_option_label",
        "pieces_per_kg",
        "price",
        "quantity",
        "unit_type",
    )
    list_filter = ("unit_type",)
    search_fields = ("order__id", "product__title", "weight_option_label")
    readonly_fields = ("weight_option_label", "pieces_per_kg", "unit_type")
