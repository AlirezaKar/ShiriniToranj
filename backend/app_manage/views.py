from pathlib import Path

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from app_content.models import BlogPost, Course, CourseEpisode, CourseLesson, CourseQuiz, QuizChoice, QuizQuestion, Tutorial
from app_main.permissions import IsSuperUser
from app_product.models import Category, Product, ProductImage, ProductWeightOption
from app_product.serializers import ProductImageSerializer

from app_manage.serializers import (
    ManageBlogSerializer,
    ManageCategorySerializer,
    ManageCourseEpisodeSerializer,
    ManageCourseLessonSerializer,
    ManageCourseQuizSerializer,
    ManageCourseSerializer,
    ManageProductImageWriteSerializer,
    ManageProductSerializer,
    ManageProductWeightOptionWriteSerializer,
    ManageTutorialSerializer,
)
from app_manage.utils import absolute_path_url, save_uploaded_file
from app_manage.cache_hooks import on_blog_changed, on_category_changed, on_product_changed


class ManageCacheMixin:
    """Invalidate Redis + Next.js caches after manage writes."""

    def perform_create(self, serializer):
        super().perform_create(serializer)
        self._invalidate_manage_cache(serializer.instance)

    def perform_update(self, serializer):
        super().perform_update(serializer)
        self._invalidate_manage_cache(serializer.instance)

    def perform_destroy(self, instance):
        self._invalidate_manage_cache(instance)
        super().perform_destroy(instance)

    def _invalidate_manage_cache(self, instance):
        raise NotImplementedError


class ManageCategoryCacheMixin(ManageCacheMixin):
    def _invalidate_manage_cache(self, instance):
        on_category_changed()


class ManageProductCacheMixin(ManageCacheMixin):
    def _invalidate_manage_cache(self, instance):
        on_product_changed(instance.slug)


class ManageBlogCacheMixin(ManageCacheMixin):
    def _invalidate_manage_cache(self, instance):
        on_blog_changed(instance.slug)

IMAGE_UPLOAD_MAX_BYTES = 8 * 1024 * 1024
VIDEO_UPLOAD_MAX_BYTES = 200 * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"}
ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".m4v", ".ogg"}


class ManageUploadMixin:
    permission_classes = [IsSuperUser]
    parser_classes = [MultiPartParser, FormParser]


class ManageEditorImageUploadView(ManageUploadMixin, APIView):
    def post(self, request):
        uploaded = request.FILES.get("file")
        if not uploaded:
            return Response({"detail": "فایل تصویر ارسال نشده است."}, status=status.HTTP_400_BAD_REQUEST)
        ext = Path(uploaded.name).suffix.lower()
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            return Response({"detail": "فرمت تصویر پشتیبانی نمی‌شود."}, status=status.HTTP_400_BAD_REQUEST)
        if uploaded.size > IMAGE_UPLOAD_MAX_BYTES:
            return Response({"detail": "حجم تصویر بیش از حد مجاز است."}, status=status.HTTP_400_BAD_REQUEST)

        relative_path = save_uploaded_file(uploaded, subdir="editor", convert_webp=ext not in {".svg", ".webp"})
        url = absolute_path_url(request, relative_path)
        return Response({"url": url, "path": relative_path}, status=status.HTTP_201_CREATED)


class ManageVideoUploadView(ManageUploadMixin, APIView):
    def post(self, request):
        uploaded = request.FILES.get("file")
        if not uploaded:
            return Response({"detail": "فایل ویدیو ارسال نشده است."}, status=status.HTTP_400_BAD_REQUEST)
        ext = Path(uploaded.name).suffix.lower()
        if ext not in ALLOWED_VIDEO_EXTENSIONS:
            return Response({"detail": "فرمت ویدیو پشتیبانی نمی‌شود."}, status=status.HTTP_400_BAD_REQUEST)
        if uploaded.size > VIDEO_UPLOAD_MAX_BYTES:
            return Response({"detail": "حجم ویدیو بیش از حد مجاز است."}, status=status.HTTP_400_BAD_REQUEST)

        relative_path = save_uploaded_file(uploaded, subdir="videos")
        url = absolute_path_url(request, relative_path)
        return Response({"url": url, "path": relative_path}, status=status.HTTP_201_CREATED)


class ManageCategoryListCreateView(ManageCategoryCacheMixin, ListCreateAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageCategorySerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Category.objects.all().order_by("order", "name")
    pagination_class = None


class ManageCategoryDetailView(ManageCategoryCacheMixin, RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageCategorySerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Category.objects.all()
    lookup_field = "slug"


class ManageProductListCreateView(ManageProductCacheMixin, ListCreateAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageProductSerializer
    queryset = (
        Product.objects.select_related("category")
        .prefetch_related("images", "weight_options")
        .order_by("-created_at")
    )
    pagination_class = None


class ManageProductDetailView(ManageProductCacheMixin, RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageProductSerializer
    queryset = Product.objects.select_related("category").prefetch_related(
        "images", "weight_options"
    )
    lookup_field = "slug"


class ManageProductWeightOptionListCreateView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request, slug: str):
        product = get_object_or_404(Product, slug=slug)
        from app_product.serializers import ProductWeightOptionSerializer

        options = product.weight_options.order_by("display_order", "id")
        return Response(
            ProductWeightOptionSerializer(options, many=True).data,
        )

    def post(self, request, slug: str):
        product = get_object_or_404(Product, slug=slug)
        if product.unit_type != Product.UnitType.WEIGHT:
            return Response(
                {"detail": "گزینه وزنی فقط برای محصولات وزنی مجاز است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = ManageProductWeightOptionWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        option = serializer.save(product=product)
        from app_product.serializers import ProductWeightOptionSerializer

        on_product_changed(product.slug)
        return Response(
            ProductWeightOptionSerializer(option).data,
            status=status.HTTP_201_CREATED,
        )


class ManageProductWeightOptionDetailView(APIView):
    permission_classes = [IsSuperUser]

    def patch(self, request, slug: str, option_id: int):
        product = get_object_or_404(Product, slug=slug)
        option = get_object_or_404(ProductWeightOption, pk=option_id, product=product)
        serializer = ManageProductWeightOptionWriteSerializer(
            option, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        from app_product.serializers import ProductWeightOptionSerializer

        on_product_changed(product.slug)
        return Response(ProductWeightOptionSerializer(option).data)

    def delete(self, request, slug: str, option_id: int):
        product = get_object_or_404(Product, slug=slug)
        option = get_object_or_404(ProductWeightOption, pk=option_id, product=product)
        option.delete()
        on_product_changed(product.slug)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ManageProductImageListCreateView(ManageUploadMixin, APIView):
    def get(self, request, slug: str):
        product = get_object_or_404(Product, slug=slug)
        images = ProductImageSerializer(product.images.order_by("order", "id"), many=True, context={"request": request})
        return Response({"images": images.data})

    def post(self, request, slug: str):
        product = get_object_or_404(Product, slug=slug)
        uploaded = request.FILES.get("image")
        if not uploaded:
            return Response({"detail": "تصویر ارسال نشده است."}, status=status.HTTP_400_BAD_REQUEST)
        ext = Path(uploaded.name).suffix.lower()
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            return Response({"detail": "فرمت تصویر پشتیبانی نمی‌شود."}, status=status.HTTP_400_BAD_REQUEST)
        if uploaded.size > IMAGE_UPLOAD_MAX_BYTES:
            return Response({"detail": "حجم تصویر بیش از حد مجاز است."}, status=status.HTTP_400_BAD_REQUEST)

        is_main = str(request.data.get("is_main", "")).lower() in ("1", "true", "yes")
        if is_main:
            ProductImage.objects.filter(product=product, is_main=True).update(is_main=False)

        image = ProductImage.objects.create(
            product=product,
            image=uploaded,
            alt_text=(request.data.get("alt_text") or "").strip() or None,
            order=int(request.data.get("order") or 0),
            is_main=is_main or not product.images.exists(),
        )
        data = ProductImageSerializer(image, context={"request": request}).data
        on_product_changed(product.slug)
        return Response(data, status=status.HTTP_201_CREATED)


class ManageProductImageDetailView(APIView):
    permission_classes = [IsSuperUser]

    def patch(self, request, slug: str, image_id: int):
        product = get_object_or_404(Product, slug=slug)
        image = get_object_or_404(ProductImage, pk=image_id, product=product)
        serializer = ManageProductImageWriteSerializer(image, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("is_main"):
            ProductImage.objects.filter(product=product, is_main=True).exclude(pk=image.pk).update(is_main=False)
        serializer.save()
        on_product_changed(product.slug)
        return Response(ProductImageSerializer(image, context={"request": request}).data)

    def delete(self, request, slug: str, image_id: int):
        product = get_object_or_404(Product, slug=slug)
        image = get_object_or_404(ProductImage, pk=image_id, product=product)
        image.delete()
        on_product_changed(product.slug)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ManageBlogListCreateView(ManageBlogCacheMixin, ListCreateAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageBlogSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = BlogPost.objects.select_related("author").order_by("-published_at")
    pagination_class = None


class ManageBlogDetailView(ManageBlogCacheMixin, RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageBlogSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = BlogPost.objects.select_related("author")
    lookup_field = "slug"


class ManageTutorialListCreateView(ListCreateAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageTutorialSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Tutorial.objects.order_by("-created_at")
    pagination_class = None


class ManageTutorialDetailView(RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageTutorialSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Tutorial.objects.all()
    lookup_field = "slug"


class ManageCourseListCreateView(ListCreateAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageCourseSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Course.objects.prefetch_related("lessons__episodes").order_by("-created_at")
    pagination_class = None


class ManageCourseDetailView(RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSuperUser]
    serializer_class = ManageCourseSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Course.objects.prefetch_related("lessons__episodes").order_by("-created_at")
    lookup_field = "slug"


class ManageCourseEpisodeListCreateView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request, slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson_slug = request.query_params.get("lesson", "").strip()
        episodes = course.episodes.select_related("lesson").order_by("lesson__order", "order", "id")
        if lesson_slug:
            episodes = episodes.filter(lesson__slug=lesson_slug)
        data = ManageCourseEpisodeSerializer(
            episodes,
            many=True,
            context={"request": request, "course": course},
        )
        return Response({"episodes": data.data})

    def post(self, request, slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson_id = request.data.get("lesson_id")
        lesson = None
        if lesson_id:
            lesson = get_object_or_404(CourseLesson, pk=lesson_id, course=course)
        else:
            lesson = course.lessons.order_by("order", "id").first()
            if not lesson:
                lesson = CourseLesson.objects.create(
                    course=course,
                    title="فصل اول",
                    slug="lesson-1",
                    order=0,
                )
        serializer = ManageCourseEpisodeSerializer(data=request.data, context={"request": request, "course": course})
        serializer.is_valid(raise_exception=True)
        episode = serializer.save(course=course, lesson=lesson)
        return Response(
            ManageCourseEpisodeSerializer(episode, context={"request": request, "course": course}).data,
            status=status.HTTP_201_CREATED,
        )


class ManageCourseLessonListCreateView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request, slug: str):
        course = get_object_or_404(Course, slug=slug)
        lessons = ManageCourseLessonSerializer(
            course.lessons.prefetch_related("episodes").order_by("order", "id"),
            many=True,
            context={"request": request, "course": course},
        )
        return Response({"lessons": lessons.data})

    def post(self, request, slug: str):
        course = get_object_or_404(Course, slug=slug)
        serializer = ManageCourseLessonSerializer(data=request.data, context={"request": request, "course": course})
        serializer.is_valid(raise_exception=True)
        lesson = serializer.save(course=course)
        return Response(
            ManageCourseLessonSerializer(lesson, context={"request": request, "course": course}).data,
            status=status.HTTP_201_CREATED,
        )


class ManageCourseLessonDetailView(APIView):
    permission_classes = [IsSuperUser]

    def patch(self, request, slug: str, lesson_slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson = get_object_or_404(CourseLesson, course=course, slug=lesson_slug)
        serializer = ManageCourseLessonSerializer(
            lesson,
            data=request.data,
            partial=True,
            context={"request": request, "course": course},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ManageCourseLessonSerializer(lesson, context={"request": request, "course": course}).data)

    def delete(self, request, slug: str, lesson_slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson = get_object_or_404(CourseLesson, course=course, slug=lesson_slug)
        if course.lessons.count() <= 1:
            return Response({"detail": "حداقل یک فصل برای دوره لازم است."}, status=status.HTTP_400_BAD_REQUEST)
        lesson.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ManageLessonQuizView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request, slug: str, lesson_slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson = get_object_or_404(CourseLesson, course=course, slug=lesson_slug)
        quiz = CourseQuiz.objects.filter(lesson=lesson).prefetch_related("questions__choices").first()
        if not quiz:
            return Response({"quiz": None})
        return Response({"quiz": ManageCourseQuizSerializer(quiz).data})

    def put(self, request, slug: str, lesson_slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson = get_object_or_404(CourseLesson, course=course, slug=lesson_slug)
        quiz, _ = CourseQuiz.objects.get_or_create(
            lesson=lesson,
            defaults={"title": f"آزمون {lesson.title}", "passing_score": 70},
        )
        title = request.data.get("title")
        passing_score = request.data.get("passing_score")
        if title is not None:
            quiz.title = title
        if passing_score is not None:
            quiz.passing_score = int(passing_score)
        quiz.save()

        questions_data = request.data.get("questions")
        if questions_data is not None:
            quiz.questions.all().delete()
            for q_index, q_item in enumerate(questions_data):
                question = QuizQuestion.objects.create(
                    quiz=quiz,
                    text=q_item.get("text", "").strip(),
                    order=q_item.get("order", q_index),
                )
                for choice_item in q_item.get("choices") or []:
                    QuizChoice.objects.create(
                        question=question,
                        text=choice_item.get("text", "").strip(),
                        is_correct=bool(choice_item.get("is_correct")),
                    )

        quiz = CourseQuiz.objects.filter(pk=quiz.pk).prefetch_related("questions__choices").first()
        return Response({"quiz": ManageCourseQuizSerializer(quiz).data})

    def delete(self, request, slug: str, lesson_slug: str):
        course = get_object_or_404(Course, slug=slug)
        lesson = get_object_or_404(CourseLesson, course=course, slug=lesson_slug)
        CourseQuiz.objects.filter(lesson=lesson).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ManageCourseEpisodeDetailView(APIView):
    permission_classes = [IsSuperUser]

    def patch(self, request, slug: str, episode_slug: str):
        course = get_object_or_404(Course, slug=slug)
        episode = get_object_or_404(CourseEpisode, course=course, slug=episode_slug)
        serializer = ManageCourseEpisodeSerializer(
            episode,
            data=request.data,
            partial=True,
            context={"request": request, "course": course},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ManageCourseEpisodeSerializer(episode, context={"request": request, "course": course}).data)

    def delete(self, request, slug: str, episode_slug: str):
        course = get_object_or_404(Course, slug=slug)
        episode = get_object_or_404(CourseEpisode, course=course, slug=episode_slug)
        episode.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
