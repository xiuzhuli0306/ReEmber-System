import base64
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import os

from .models import Video


VIDEO_DIR = os.path.join(settings.BASE_DIR, "video_storage")

if not os.path.exists(VIDEO_DIR):
    os.makedirs(VIDEO_DIR)


@csrf_exempt
def upload_video(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    title = request.POST.get("title")
    file_base64 = request.POST.get("file")

    if not file_base64:
        return JsonResponse({"error": "missing file"}, status=400)

    video = Video.objects.create(
        title=title or "Untitled",
        file_base64=file_base64,
        uploader=request.user if request.user.is_authenticated else None
    )

    return JsonResponse({
        "message": "video uploaded",
        "video_id": str(video.id)
    })


def list_videos(request):

    videos = Video.objects.all().values(
        "id",
        "title",
        "created_at"
    )

    return JsonResponse({
        "videos": list(videos)
    })


def get_video(request, video_id):

    try:
        video = Video.objects.get(id=video_id)
    except Video.DoesNotExist:
        return JsonResponse({"error": "not found"}, status=404)

    return JsonResponse({
        "id": str(video.id),
        "title": video.title,
        "file": video.file_base64
    })


@csrf_exempt
def rename_video(request, video_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        video = Video.objects.get(id=video_id)
    except Video.DoesNotExist:
        return JsonResponse({"error": "not found"}, status=404)

    new_title = request.POST.get("title")

    video.title = new_title
    video.save()

    return JsonResponse({"message": "updated"})


@csrf_exempt
def delete_video(request, video_id):

    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE required"}, status=400)

    try:
        video = Video.objects.get(id=video_id)
    except Video.DoesNotExist:
        return JsonResponse({"error": "not found"}, status=404)

    video.delete()

    return JsonResponse({"message": "deleted"})