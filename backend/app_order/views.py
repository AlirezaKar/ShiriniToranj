from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Count
from django.shortcuts import redirect
from django.views import View
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from app_account.models import Address
from app_account.validators import validate_email_address
from app_order.models import Cart, CartItem, Order, OrderItem
from app_order.serializers import (
    CartItemWriteSerializer,
    CartMergeSerializer,
    CartSerializer,
    CheckoutSerializer,
    OrderDetailSerializer,
    OrderListSerializer,
)
from app_product.models import Product, ProductWeightOption
from app_product.units import validate_cart_quantity
from config.utils.frontend import build_frontend_url, origin_from_request, store_payment_return_origin

User = get_user_model()


def sync_user_email(user: User, raw_email: str) -> None:
    try:
        email = validate_email_address(raw_email)
    except DjangoValidationError as exc:
        raise ValueError(exc.messages[0] if exc.messages else str(exc)) from exc

    if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
        raise ValueError("این ایمیل قبلاً ثبت شده است.")

    if user.email != email:
        user.email = email
        user.save(update_fields=["email"])


def get_or_create_cart(user) -> Cart:
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def cart_queryset(user):
    return (
        CartItem.objects.filter(cart__user=user)
        .select_related("cart", "product", "product__category", "weight_option")
        .prefetch_related("product__images", "product__weight_options")
        .order_by("id")
    )


def resolve_weight_option(product: Product, weight_option_id: int | None) -> ProductWeightOption | None:
    if product.is_weight_based:
        if not weight_option_id:
            raise ValueError("انتخاب نوع برش / تعداد در هر کیلو الزامی است.")
        option = ProductWeightOption.objects.filter(
            pk=weight_option_id,
            product=product,
            is_active=True,
        ).first()
        if not option:
            raise ValueError("گزینه وزنی انتخاب‌شده معتبر نیست.")
        return option
    if weight_option_id:
        raise ValueError("گزینه وزنی فقط برای محصولات وزنی مجاز است.")
    return None


def serialize_cart(request, items) -> dict:
    item_list = list(items)
    total = sum(item.line_total for item in item_list)
    count = len(item_list)
    from app_order.serializers import CartItemSerializer

    return {
        "items": CartItemSerializer(item_list, many=True, context={"request": request}).data,
        "item_count": count,
        "total_price": total,
    }


def resolve_checkout_address(user, data) -> Address:
    address_id = data.get("address_id")
    if address_id:
        address = Address.objects.filter(user=user, pk=address_id).first()
        if not address:
            raise ValueError("آدرس یافت نشد.")
        return address

    address_payload = data["address"]
    return Address.objects.create(user=user, **address_payload)


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = cart_queryset(request.user)
        return Response(serialize_cart(request, items))


class CartItemAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CartItemWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_id = serializer.validated_data["product_id"]
        quantity = serializer.validated_data["quantity"]
        weight_option_id = serializer.validated_data.get("weight_option_id")

        product = Product.objects.filter(pk=product_id, is_active=True).first()
        if not product:
            return Response({"detail": "محصول یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
        if product.stock <= 0:
            return Response({"detail": "این محصول ناموجود است."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            weight_option = resolve_weight_option(product, weight_option_id)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        qty_error = validate_cart_quantity(product, quantity)
        if qty_error:
            return Response({"detail": qty_error}, status=status.HTTP_400_BAD_REQUEST)

        cart = get_or_create_cart(request.user)
        item, created = CartItem.objects.select_for_update().get_or_create(
            cart=cart,
            product=product,
            weight_option=weight_option,
            defaults={"quantity": quantity},
        )

        if not created:
            new_qty = item.quantity + quantity
            qty_error = validate_cart_quantity(product, new_qty)
            if qty_error:
                return Response({"detail": qty_error}, status=status.HTTP_400_BAD_REQUEST)
            item.quantity = new_qty
            item.save(update_fields=["quantity"])

        items = cart_queryset(request.user)
        return Response(serialize_cart(request, items), status=status.HTTP_201_CREATED)


class CartItemUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def patch(self, request, item_id):
        quantity = request.data.get("quantity")
        if not isinstance(quantity, int) or quantity < 1:
            return Response({"detail": "تعداد نامعتبر است."}, status=status.HTTP_400_BAD_REQUEST)

        item = (
            CartItem.objects.select_for_update()
            .select_related("product")
            .filter(cart__user=request.user, pk=item_id)
            .first()
        )
        if not item:
            return Response({"detail": "آیتم سبد یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
        qty_error = validate_cart_quantity(item.product, quantity)
        if qty_error:
            return Response({"detail": qty_error}, status=status.HTTP_400_BAD_REQUEST)

        item.quantity = quantity
        item.save(update_fields=["quantity"])
        items = cart_queryset(request.user)
        return Response(serialize_cart(request, items))


class CartItemDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, item_id):
        deleted, _ = CartItem.objects.filter(cart__user=request.user, pk=item_id).delete()
        if not deleted:
            return Response({"detail": "آیتم سبد یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
        items = cart_queryset(request.user)
        return Response(serialize_cart(request, items))


class CartMergeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CartMergeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = get_or_create_cart(request.user)

        entries = serializer.validated_data["items"]
        product_ids = [entry["product_id"] for entry in entries]
        products_by_id = {
            p.pk: p
            for p in Product.objects.filter(pk__in=product_ids, is_active=True)
        }

        for entry in entries:
            product = products_by_id.get(entry["product_id"])
            if not product or product.stock <= 0:
                continue
            try:
                weight_option = resolve_weight_option(
                    product,
                    entry.get("weight_option_id"),
                )
            except ValueError:
                continue
            qty = entry["quantity"]
            if validate_cart_quantity(product, qty):
                continue
            qty = min(qty, product.stock)
            item, created = CartItem.objects.select_for_update().get_or_create(
                cart=cart,
                product=product,
                weight_option=weight_option,
                defaults={"quantity": qty},
            )
            if not created:
                merged_qty = min(item.quantity + qty, product.stock)
                if not validate_cart_quantity(product, merged_qty):
                    item.quantity = merged_qty
                    item.save(update_fields=["quantity"])

        items = cart_queryset(request.user)
        return Response(serialize_cart(request, items))


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        from app_payment.gateway import PaymentGatewayError, initiate_order_payment

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        items = list(cart_queryset(request.user))
        if not items:
            return Response({"detail": "سبد خرید خالی است."}, status=status.HTTP_400_BAD_REQUEST)

        for item in items:
            if item.product.stock < item.quantity:
                return Response(
                    {"detail": f"موجودی «{item.product.title}» کافی نیست."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        try:
            sync_user_email(request.user, serializer.validated_data["email"])
            address = resolve_checkout_address(request.user, serializer.validated_data)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        total_price = sum(item.line_total for item in items)
        order = Order.objects.create(
            user=request.user,
            address=address,
            total_price=total_price,
            status=Order.Status.PENDING,
            is_paid=False,
            customer_notes=serializer.validated_data.get("customer_notes", ""),
        )

        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    product=item.product,
                    price=item.product.final_price,
                    quantity=item.quantity,
                    unit_type=item.product.unit_type,
                    weight_option_label=(
                        item.weight_option.display_label() if item.weight_option else ""
                    ),
                    pieces_per_kg=(
                        item.weight_option.quantity if item.weight_option else None
                    ),
                )
                for item in items
            ]
        )

        try:
            payment = initiate_order_payment(order, request)
        except PaymentGatewayError as exc:
            order.status = Order.Status.CANCELED
            order.save(update_fields=["status"])
            return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

        order.authority = payment.authority
        order.save(update_fields=["authority"])

        from app_order.emails import send_order_submitted

        send_order_submitted(order)

        return_origin = origin_from_request(request)
        if return_origin:
            store_payment_return_origin(payment.authority, return_origin)

        return Response(
            {
                "order_id": order.id,
                "payment_url": payment.payment_url,
                "detail": "در حال انتقال به درگاه پرداخت…",
            },
            status=status.HTTP_201_CREATED,
        )


class OrderPaymentCallbackView(View):
    def get(self, request):
        from app_payment.gateway import PaymentGatewayError, verify_order_payment

        authority = request.GET.get("Authority", "")
        status_param = request.GET.get("Status", "")

        if not authority:
            return redirect(build_frontend_url("/orders", payment="invalid"))

        try:
            with transaction.atomic():
                order = (
                    Order.objects.select_for_update()
                    .prefetch_related("items__product")
                    .get(authority=authority)
                )

                if order.is_paid:
                    return redirect(
                        build_frontend_url(
                            "/orders",
                            authority=authority,
                            payment="success",
                            order=order.id,
                        )
                    )

                if status_param != "OK":
                    if not order.is_paid and order.status == Order.Status.PENDING:
                        order.status = Order.Status.CANCELED
                        order.save(update_fields=["status"])
                    return redirect(
                        build_frontend_url(
                            "/orders",
                            authority=authority,
                            payment="canceled",
                            order=order.id,
                        )
                    )

                try:
                    ref_id = verify_order_payment(order)
                except PaymentGatewayError:
                    if not order.is_paid and order.status == Order.Status.PENDING:
                        order.status = Order.Status.CANCELED
                        order.save(update_fields=["status"])
                    return redirect(
                        build_frontend_url(
                            "/orders",
                            authority=authority,
                            payment="failed",
                            order=order.id,
                        )
                    )

                order.refresh_from_db()
                if not order.is_paid:
                    from app_order.fulfillment import InsufficientStockError, complete_paid_order

                    try:
                        complete_paid_order(order, payment_ref=ref_id)
                    except InsufficientStockError:
                        order.status = Order.Status.CANCELED
                        order.save(update_fields=["status"])
                        return redirect(
                            build_frontend_url(
                                "/orders",
                                authority=authority,
                                payment="failed",
                                order=order.id,
                            )
                        )

                return redirect(
                    build_frontend_url(
                        "/orders",
                        authority=authority,
                        payment="success",
                        order=order.id,
                        ref=ref_id,
                    )
                )
        except Order.DoesNotExist:
            return redirect(build_frontend_url("/orders", payment="invalid"))


class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderListSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .annotate(item_count=Count("items"))
            .prefetch_related("items")
        )


class OrderDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderDetailSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).select_related("address").prefetch_related(
            "items__product"
        )
