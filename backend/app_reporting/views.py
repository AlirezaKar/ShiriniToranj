from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from app_content.models import Course, CourseEpisode
from app_reporting.models import ContentReport
from app_reporting.serializers import ContentReportCreateSerializer


class CourseReportCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        course = Course.objects.filter(is_published=True, slug=slug).first()
        if not course:
            return Response({"detail": "دوره یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ContentReportCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        episode = None
        episode_slug = data.get("episode_slug")
        if episode_slug:
            episode = CourseEpisode.objects.filter(course=course, slug=episode_slug).first()
            if not episode:
                return Response({"detail": "جلسه یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
            target_type = ContentReport.Target.EPISODE
        else:
            target_type = ContentReport.Target.COURSE

        ContentReport.objects.create(
            user=request.user,
            target_type=target_type,
            course=course,
            episode=episode,
            reason=data["reason"],
            message=data.get("message", ""),
        )

        return Response(
            {"detail": "گزارش شما ثبت شد. از همکاری شما سپاسگزاریم."},
            status=status.HTTP_201_CREATED,
        )
