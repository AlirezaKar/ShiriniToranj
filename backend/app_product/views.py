from django.db.models import F, Prefetch
from rest_framework import permissions, status
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from app_product.models import Category, Comment, Product, ProductImage, ProductWeightOption
from app_product.serializers import (
    CategorySerializer,
    CommentCreateSerializer,
    CommentSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)
from config.cache_utils import (
    CATEGORIES_TTL,
    PRODUCT_LIST_TTL,
    _list_query_params,
    api_response_cache_enabled,
    categories_cache_key,
    get_cached_list_response,
    product_list_cache_key,
    set_cached_list_response,
)

APPROVED_PRODUCT_COMMENTS = (
    Comment.objects.filter(is_approved=True, parent__isnull=True)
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
    .order_by("-created_at")
)


class StandardPagination(PageNumberPagination):
    page_size = 24
    page_size_query_param = "page_size"
    max_page_size = 100


class CategoryListView(ListAPIView):
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.filter(is_active=True).order_by("order", "name")

    def list(self, request, *args, **kwargs):
        if not api_response_cache_enabled():
            return super().list(request, *args, **kwargs)
        key = categories_cache_key()
        cached = get_cached_list_response(request, key)
        if cached is not None:
            return Response(cached)
        response = super().list(request, *args, **kwargs)
        set_cached_list_response(key, response.data, CATEGORIES_TTL)
        return response


class ProductListView(ListAPIView):
    serializer_class = ProductListSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = (
            Product.objects.filter(is_active=True)
            .select_related("category")
            .prefetch_related(
                "images",
                Prefetch(
                    "weight_options",
                    queryset=ProductWeightOption.objects.filter(is_active=True).order_by(
                        "display_order", "id"
                    ),
                    to_attr="_prefetched_weight_options",
                ),
            )
            .order_by("-created_at")
        )

        category_slug = self.request.query_params.get("category")
        if category_slug:
            qs = qs.filter(category__slug=category_slug)

        if self.request.query_params.get("on_sale") in ("1", "true", "True"):
            qs = qs.filter(
                discounted_price__isnull=False,
                discounted_price__lt=F("price"),
            )

        return qs

    def list(self, request, *args, **kwargs):
        if not api_response_cache_enabled():
            return super().list(request, *args, **kwargs)
        key = product_list_cache_key(_list_query_params(request))
        cached = get_cached_list_response(request, key)
        if cached is not None:
            return Response(cached)
        response = super().list(request, *args, **kwargs)
        set_cached_list_response(key, response.data, PRODUCT_LIST_TTL)
        return response


class ProductDetailView(RetrieveAPIView):
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Product.objects.filter(is_active=True)
            .select_related("category")
            .prefetch_related(
                Prefetch("images", queryset=ProductImage.objects.order_by("order", "id")),
                Prefetch(
                    "weight_options",
                    queryset=ProductWeightOption.objects.filter(is_active=True).order_by(
                        "display_order", "id"
                    ),
                    to_attr="_prefetched_weight_options",
                ),
                Prefetch(
                    "comments",
                    queryset=APPROVED_PRODUCT_COMMENTS[:50],
                    to_attr="_prefetched_comments",
                ),
            )
        )


class ProductStockView(APIView):
    """Lightweight stock/unit snapshot for client-side PDP refresh."""

    def get(self, request, slug):
        product = (
            Product.objects.filter(is_active=True, slug=slug)
            .prefetch_related(
                Prefetch(
                    "weight_options",
                    queryset=ProductWeightOption.objects.filter(is_active=True).order_by(
                        "display_order", "id"
                    ),
                    to_attr="_prefetched_weight_options",
                )
            )
            .first()
        )
        if not product:
            return Response({"detail": "محصول یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        from app_product.serializers import ProductWeightOptionSerializer

        weight_options = []
        if product.unit_type == Product.UnitType.WEIGHT:
            options = getattr(product, "_prefetched_weight_options", None)
            if options is None:
                options = product.weight_options.filter(is_active=True).order_by(
                    "display_order", "id"
                )
            weight_options = ProductWeightOptionSerializer(options, many=True).data

        return Response(
            {
                "slug": product.slug,
                "unit_type": product.unit_type,
                "stock": product.stock,
                "weight_options": weight_options,
            }
        )


class RelatedProductListView(ListAPIView):
    serializer_class = ProductListSerializer
    pagination_class = None

    def get_queryset(self):
        slug = self.kwargs["slug"]
        product = Product.objects.filter(slug=slug, is_active=True).first()
        if not product:
            return Product.objects.none()
        return (
            Product.objects.filter(is_active=True, category=product.category)
            .exclude(pk=product.pk)
            .select_related("category")
            .prefetch_related("images")[:4]
        )


class ProductCommentCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        product = Product.objects.filter(is_active=True, slug=slug).first()
        if not product:
            return Response({"detail": "محصول یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        serializer = CommentCreateSerializer(
            data=request.data,
            context={"product": product, "request": request},
        )
        serializer.is_valid(raise_exception=True)

        parent = serializer.validated_data.get("parent")
        user = request.user
        is_approved = user.is_staff or user.is_superuser

        comment = Comment.objects.create(
            product=product,
            user=user,
            parent=parent,
            text=serializer.validated_data["text"],
            rating=serializer.validated_data.get("rating", Comment.Rating.FIVE),
            is_approved=is_approved,
        )

        return Response(
            {
                "comment": CommentSerializer(comment, context={"request": request}).data,
                "pending_approval": not comment.is_approved,
                "detail": (
                    "نظر شما ثبت شد و پس از تایید نمایش داده می‌شود."
                    if not comment.is_approved
                    else "نظر شما منتشر شد."
                ),
            },
            status=status.HTTP_201_CREATED,
        )
