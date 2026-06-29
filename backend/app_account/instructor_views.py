from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.generics import ListAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from app_account.instructor_serializers import (
    InstructorProfileSerializer,
    InstructorPublicSerializer,
    InstructorUserOptionSerializer,
)
from app_content.models import Course, CourseEnrollment
from app_content.serializers import CourseListSerializer
from app_main.permissions import IsSuperUser

User = get_user_model()


def instructor_public_queryset():
    published = Q(taught_courses__is_published=True)
    return (
        User.objects.filter(taught_courses__isnull=False)
        .distinct()
        .annotate(
            course_count=Count("taught_courses", filter=published, distinct=True),
            student_count=Count(
                "taught_courses__enrollments",
                filter=published,
                distinct=True,
            ),
        )
    )


class InstructorPublicDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, username: str):
        user = get_object_or_404(instructor_public_queryset(), username=username)
        profile = InstructorPublicSerializer(user, context={"request": request}).data
        courses_qs = (
            Course.objects.filter(is_published=True, instructor=user)
            .annotate(
                episode_count=Count("episodes"),
                enrollment_count=Count("enrollments", distinct=True),
            )
            .order_by("-created_at")
        )
        courses = CourseListSerializer(
            courses_qs,
            many=True,
            context={"request": request},
        ).data
        return Response({**profile, "courses": courses})


class InstructorCoursesListView(ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CourseListSerializer
    pagination_class = None

    def get_queryset(self):
        user = get_object_or_404(User.objects.all(), username=self.kwargs["username"])
        return (
            Course.objects.filter(is_published=True, instructor=user)
            .annotate(
                episode_count=Count("episodes"),
                enrollment_count=Count("enrollments", distinct=True),
            )
            .order_by("-created_at")
        )


class InstructorProfileView(APIView):
    permission_classes = [IsSuperUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        serializer = InstructorProfileSerializer(request.user, context={"request": request})
        return Response(serializer.data)

    def patch(self, request):
        serializer = InstructorProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class InstructorUserOptionsView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request):
        users = User.objects.filter(is_superuser=True).order_by("username")
        data = InstructorUserOptionSerializer(users, many=True).data
        return Response({"users": data})


class ManageCourseEnrollmentsView(APIView):
    permission_classes = [IsSuperUser]

    def get(self, request, slug: str):
        course = get_object_or_404(Course, slug=slug)
        enrollments = (
            CourseEnrollment.objects.filter(course=course)
            .select_related("user")
            .order_by("-enrolled_at")
        )
        rows = [
            {
                "user_id": e.user_id,
                "username": e.user.username,
                "full_name": e.user.get_full_name() or e.user.username,
                "enrolled_at": e.enrolled_at,
                "price_paid": e.price_paid,
            }
            for e in enrollments
        ]
        return Response({"enrollments": rows, "count": len(rows)})
