from django.conf import settings
from django.db.models import Prefetch
from rest_framework import serializers

from app_product.models import Category, Comment, Product, ProductImage, ProductWeightOption


def absolute_media_url(request, file_field) -> str | None:
    if not file_field:
        return None
    try:
        url = file_field.url
    except (ValueError, OSError):
        return None
    if url.startswith(("http://", "https://")):
        return url
    if request is not None:
        try:
            return request.build_absolute_uri(url)
        except Exception:
            pass
    base = getattr(settings, "PUBLIC_API_URL", "http://127.0.0.1:8000").rstrip("/")
    return f"{base}{url}" if url.startswith("/") else f"{base}/{url}"


def verified_buyer_ids_for_product(product_id: int, user_ids: set[int]) -> set[int]:
    if not user_ids:
        return set()
    from app_order.models import OrderItem

    return set(
        OrderItem.objects.filter(
            product_id=product_id,
            order__is_paid=True,
            order__user_id__in=user_ids,
        ).values_list("order__user_id", flat=True)
    )


class CategorySerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "parent",
            "order",
            "image",
        )

    def get_image(self, obj: Category) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.image)


class ProductWeightOptionSerializer(serializers.ModelSerializer):
    display_label = serializers.SerializerMethodField()

    class Meta:
        model = ProductWeightOption
        fields = ("id", "quantity", "display_order", "display_label")

    def get_display_label(self, obj: ProductWeightOption) -> str:
        return obj.display_label()


class ProductImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ("id", "url", "alt_text", "order", "is_main")

    def get_url(self, obj: ProductImage) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.image)


class CommentSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    is_staff = serializers.SerializerMethodField()
    is_verified_buyer = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = (
            "id",
            "user_name",
            "is_staff",
            "text",
            "rating",
            "is_verified_buyer",
            "created_at",
            "replies",
        )

    def get_user_name(self, obj: Comment) -> str:
        return obj.user.get_full_name() or obj.user.username

    def get_is_staff(self, obj: Comment) -> bool:
        return obj.user.is_staff or obj.user.is_superuser

    def get_is_verified_buyer(self, obj: Comment) -> bool:
        verified = self.context.get("verified_buyer_ids")
        if verified is None:
            return obj.is_verified_buyer
        return obj.user_id in verified

    def get_replies(self, obj: Comment) -> list:
        replies = getattr(obj, "_prefetched_replies", None)
        if replies is None:
            replies = obj.replies.filter(is_approved=True).select_related("user").order_by("created_at")
        return CommentSerializer(replies, many=True, context=self.context).data


class CommentCreateSerializer(serializers.ModelSerializer):
    parent_id = serializers.PrimaryKeyRelatedField(
        queryset=Comment.objects.all(),
        source="parent",
        required=False,
        allow_null=True,
        write_only=True,
    )

    class Meta:
        model = Comment
        fields = ("text", "rating", "parent_id")

    def validate_text(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("متن نظر خیلی کوتاه است.")
        return cleaned

    def validate(self, attrs):
        parent = attrs.get("parent")
        product = self.context["product"]
        if parent and parent.product_id != product.id:
            raise serializers.ValidationError({"parent_id": "نظر والد متعلق به این محصول نیست."})
        if parent:
            attrs["rating"] = Comment.Rating.FIVE
        elif attrs.get("rating") is None:
            attrs["rating"] = Comment.Rating.FIVE
        return attrs


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    main_image = serializers.SerializerMethodField()
    final_price = serializers.IntegerField(read_only=True)
    is_on_sale = serializers.BooleanField(read_only=True)
    unit_type_label = serializers.CharField(source="get_unit_type_display", read_only=True)
    weight_options = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "title",
            "slug",
            "unit_type",
            "unit_type_label",
            "pieces_per_package",
            "weight_options",
            "price",
            "discounted_price",
            "final_price",
            "is_on_sale",
            "stock",
            "category_name",
            "category_slug",
            "main_image",
        )

    def get_main_image(self, obj: Product) -> str | None:
        images = list(obj.images.all())
        img = next((i for i in images if i.is_main), None) or (images[0] if images else None)
        if not img:
            return None
        return absolute_media_url(self.context.get("request"), img.image)

    def get_weight_options(self, obj: Product) -> list:
        if obj.unit_type != Product.UnitType.WEIGHT:
            return []
        options = getattr(obj, "_prefetched_weight_options", None)
        if options is None:
            options = obj.weight_options.filter(is_active=True).order_by("display_order", "id")
        return ProductWeightOptionSerializer(options, many=True).data


class ProductDetailSerializer(ProductListSerializer):
    category = CategorySerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    comments = serializers.SerializerMethodField()

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description",
            "detailed_description",
            "en_title",
            "category",
            "images",
            "comments",
            "created_at",
        )

    def get_comments(self, obj: Product) -> list:
        qs = getattr(obj, "_prefetched_comments", None)
        if qs is None:
            qs = list(
                obj.comments.filter(is_approved=True, parent__isnull=True)
                .select_related("user")
                .prefetch_related(
                    Prefetch(
                        "replies",
                        queryset=Comment.objects.filter(is_approved=True)
                        .select_related("user")
                        .order_by("created_at"),
                        to_attr="_prefetched_replies",
                    )
                )
                .order_by("-created_at")[:50]
            )
        user_ids: set[int] = set()
        for comment in qs:
            user_ids.add(comment.user_id)
            for reply in getattr(comment, "_prefetched_replies", []):
                user_ids.add(reply.user_id)
        comment_context = {
            **self.context,
            "verified_buyer_ids": verified_buyer_ids_for_product(obj.id, user_ids),
        }
        return CommentSerializer(qs, many=True, context=comment_context).data

