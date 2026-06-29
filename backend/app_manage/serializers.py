from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from app_content.models import BlogPost, Course, CourseEpisode, CourseLesson, CourseQuiz, QuizChoice, QuizQuestion, Tutorial
from app_product.models import Category, Product, ProductImage, ProductWeightOption
from app_product.serializers import ProductWeightOptionSerializer
from app_product.serializers import ProductImageSerializer, absolute_media_url

from app_manage.utils import unique_slug


class ManageMultipartSerializerMixin:
    """Coerce multipart string booleans for HTML form posts."""

    boolean_fields: tuple[str, ...] = ()

    def to_internal_value(self, data):
        if hasattr(data, "get"):
            data = data.copy()
            for key in self.boolean_fields:
                if key in data and isinstance(data.get(key), str):
                    data[key] = data[key].lower() in ("true", "1", "yes", "on")
        return super().to_internal_value(data)


class ManageCategorySerializer(ManageMultipartSerializerMixin, serializers.ModelSerializer):
    boolean_fields = ("is_active",)
    image = serializers.ImageField(required=False, allow_null=True)
    image_url = serializers.SerializerMethodField()
    parent_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source="parent",
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "parent_id",
            "order",
            "is_active",
            "image",
            "image_url",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at", "image_url")

    def get_image_url(self, obj: Category) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.image)

    def validate(self, attrs):
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        name = attrs.get("name") or (self.instance.name if self.instance else "")
        if not slug and name:
            attrs["slug"] = unique_slug(
                Category,
                name,
                slug_field="slug",
                max_length=120,
            )
        return attrs


class ManageProductImageWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "alt_text", "order", "is_main")
        read_only_fields = ("id",)


class ManageProductSerializer(ManageMultipartSerializerMixin, serializers.ModelSerializer):
    boolean_fields = ("is_active",)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source="category",
    )
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    weight_options = ProductWeightOptionSerializer(many=True, read_only=True)
    final_price = serializers.IntegerField(read_only=True)
    is_on_sale = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = (
            "id",
            "title",
            "en_title",
            "slug",
            "description",
            "detailed_description",
            "category_id",
            "category_name",
            "category_slug",
            "unit_type",
            "pieces_per_package",
            "weight_options",
            "price",
            "discounted_price",
            "stock",
            "is_active",
            "images",
            "final_price",
            "is_on_sale",
            "created_at",
        )
        read_only_fields = ("created_at", "final_price", "is_on_sale", "images", "weight_options")

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            attrs["slug"] = unique_slug(Product, title)
        discounted = attrs.get("discounted_price", serializers.empty)
        price = attrs.get("price", self.instance.price if self.instance else None)
        if discounted is serializers.empty and self.instance:
            discounted = self.instance.discounted_price
        if discounted in ("", 0):
            discounted = None
            attrs["discounted_price"] = None
        if discounted not in (None, serializers.empty) and price is not None:
            if discounted >= price:
                raise serializers.ValidationError(
                    {"discounted_price": "قیمت با تخفیف باید کمتر از قیمت اصلی باشد."}
                )

        unit_type = attrs.get(
            "unit_type",
            self.instance.unit_type if self.instance else Product.UnitType.PIECE,
        )
        if unit_type == Product.UnitType.WEIGHT:
            stock = attrs.get("stock", self.instance.stock if self.instance else 0)
            if stock and stock % 250 != 0:
                raise serializers.ValidationError(
                    {"stock": "موجودی وزنی باید مضربی از ۰.۲۵ کیلو باشد."}
                )
        return attrs


class ManageProductWeightOptionWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductWeightOption
        fields = ("id", "quantity", "display_order", "is_active")
        read_only_fields = ("id",)

    def validate_quantity(self, value: int) -> int:
        if value < 1:
            raise serializers.ValidationError("تعداد در هر کیلو باید حداقل ۱ باشد.")
        return value


class ManageBlogSerializer(ManageMultipartSerializerMixin, serializers.ModelSerializer):
    boolean_fields = ("is_published",)
    thumbnail = serializers.ImageField(required=False, allow_null=True)
    thumbnail_url = serializers.SerializerMethodField()
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = (
            "id",
            "title",
            "slug",
            "excerpt",
            "body",
            "thumbnail",
            "thumbnail_url",
            "is_published",
            "author_name",
            "published_at",
            "updated_at",
        )
        read_only_fields = ("published_at", "updated_at", "thumbnail_url", "author_name")

    def get_thumbnail_url(self, obj: BlogPost) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)

    def get_author_name(self, obj: BlogPost) -> str:
        if obj.author:
            return obj.author.get_full_name() or obj.author.username
        return ""

    def create(self, validated_data):
        validated_data["author"] = self.context["request"].user
        if not validated_data.get("slug"):
            validated_data["slug"] = unique_slug(BlogPost, validated_data["title"])
        return super().create(validated_data)

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            attrs["slug"] = unique_slug(BlogPost, title)
        return attrs


class ManageTutorialSerializer(ManageMultipartSerializerMixin, serializers.ModelSerializer):
    boolean_fields = ("is_published",)
    thumbnail = serializers.ImageField(required=False, allow_null=True)
    thumbnail_url = serializers.SerializerMethodField()
    duration_minutes = serializers.IntegerField(read_only=True)

    class Meta:
        model = Tutorial
        fields = (
            "id",
            "title",
            "slug",
            "description",
            "thumbnail",
            "thumbnail_url",
            "video_url",
            "duration_minutes",
            "is_published",
            "created_at",
        )
        read_only_fields = ("created_at", "thumbnail_url", "duration_minutes")

    def get_thumbnail_url(self, obj: Tutorial) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            attrs["slug"] = unique_slug(Tutorial, title)
        video_url = attrs.get("video_url")
        if video_url is not None and not str(video_url).strip():
            raise serializers.ValidationError({"video_url": "لینک ویدیو الزامی است."})
        return attrs


User = get_user_model()


class ManageCourseEpisodeSerializer(serializers.ModelSerializer):
    duration_minutes = serializers.IntegerField(read_only=True)
    lesson_id = serializers.PrimaryKeyRelatedField(
        queryset=CourseLesson.objects.all(),
        source="lesson",
        required=False,
    )

    class Meta:
        model = CourseEpisode
        fields = (
            "id",
            "lesson_id",
            "title",
            "slug",
            "order",
            "video_url",
            "duration_minutes",
            "is_preview",
            "description",
        )
        read_only_fields = ("id", "duration_minutes")

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            course = self.context.get("course") or (self.instance.course if self.instance else None)
            if course:
                base_slug = unique_slug(CourseEpisode, title, max_length=280)
                slug = base_slug
                counter = 1
                while CourseEpisode.objects.filter(course=course, slug=slug).exists():
                    suffix = f"-{counter}"
                    slug = f"{base_slug[: 280 - len(suffix)]}{suffix}"
                    counter += 1
                attrs["slug"] = slug
        return attrs


class ManageCourseLessonSerializer(serializers.ModelSerializer):
    episodes = ManageCourseEpisodeSerializer(many=True, read_only=True)

    class Meta:
        model = CourseLesson
        fields = ("id", "title", "slug", "order", "description", "episodes")
        read_only_fields = ("id", "episodes")

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            course = self.context.get("course") or (self.instance.course if self.instance else None)
            if course:
                base_slug = unique_slug(CourseLesson, title, max_length=280)
                slug = base_slug
                counter = 1
                while CourseLesson.objects.filter(course=course, slug=slug).exists():
                    suffix = f"-{counter}"
                    slug = f"{base_slug[: 280 - len(suffix)]}{suffix}"
                    counter += 1
                attrs["slug"] = slug
        return attrs


class ManageQuizChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizChoice
        fields = ("id", "text", "is_correct")
        read_only_fields = ("id",)


class ManageQuizQuestionSerializer(serializers.ModelSerializer):
    choices = ManageQuizChoiceSerializer(many=True, required=False)

    class Meta:
        model = QuizQuestion
        fields = ("id", "text", "order", "choices")
        read_only_fields = ("id",)


class ManageCourseQuizSerializer(serializers.ModelSerializer):
    questions = ManageQuizQuestionSerializer(many=True, required=False)

    class Meta:
        model = CourseQuiz
        fields = ("id", "title", "passing_score", "questions")
        read_only_fields = ("id",)


class ManageCourseSerializer(ManageMultipartSerializerMixin, serializers.ModelSerializer):
    boolean_fields = ("is_free", "is_published", "allow_video_download")
    thumbnail = serializers.ImageField(required=False, allow_null=True)
    thumbnail_url = serializers.SerializerMethodField()
    lessons = ManageCourseLessonSerializer(many=True, read_only=True)
    level_label = serializers.CharField(source="get_level_display", read_only=True)
    instructor_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(is_superuser=True),
        source="instructor",
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Course
        fields = (
            "id",
            "title",
            "slug",
            "description",
            "instructor_id",
            "thumbnail",
            "thumbnail_url",
            "level",
            "level_label",
            "is_free",
            "price",
            "allow_video_download",
            "is_published",
            "lessons",
            "created_at",
        )
        read_only_fields = ("created_at", "thumbnail_url", "level_label", "lessons")

    def get_thumbnail_url(self, obj: Course) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)

    def validate(self, attrs):
        title = attrs.get("title") or (self.instance.title if self.instance else "")
        slug = attrs.get("slug") or (self.instance.slug if self.instance else "")
        if not slug and title:
            attrs["slug"] = unique_slug(Course, title)
        is_free = attrs.get("is_free", self.instance.is_free if self.instance else False)
        price = attrs.get("price", self.instance.price if self.instance else None)
        if not is_free and price in (None, ""):
            if self.instance is None or "is_free" in attrs or "price" in attrs:
                raise serializers.ValidationError({"price": "برای دوره غیررایگان قیمت الزامی است."})
        if is_free:
            attrs["price"] = None
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        request = self.context.get("request")
        if not validated_data.get("instructor") and request and request.user.is_superuser:
            validated_data["instructor"] = request.user
        course = super().create(validated_data)
        base_slug = unique_slug(CourseLesson, "فصل اول", max_length=280)
        slug_val = base_slug
        counter = 1
        while CourseLesson.objects.filter(course=course, slug=slug_val).exists():
            suffix = f"-{counter}"
            slug_val = f"{base_slug[: 280 - len(suffix)]}{suffix}"
            counter += 1
        CourseLesson.objects.create(
            course=course,
            title="فصل اول",
            slug=slug_val,
            order=0,
        )
        return course
