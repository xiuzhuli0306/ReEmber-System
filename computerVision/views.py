import cv2
import numpy as np
import base64
from pyzbar import pyzbar
from rest_framework.views import APIView
from rest_framework.response import Response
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


class BarcodeCropView(APIView):
    def post(self, request):
        # 1. Receive the image file securely
        image_file = request.FILES.get('image')
        if not image_file:
            return Response({"error": "No image file provided in 'image' field"}, status=400)

        try:
            # 2. Decode the raw image bytes
            file_bytes = image_file.read()
            nparr = np.frombuffer(file_bytes, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if image is None:
                return Response({"error": "Failed to decode the image file"}, status=400)

            # 3. Upscale low-resolution images for better detection
            if image.shape[1] < 600 or image.shape[0] < 600:
                image = cv2.resize(image, None, fx=2.5, fy=2.5, interpolation=cv2.INTER_CUBIC)
            
            img_h, img_w = image.shape[:2]

            # 4. Multi-scan mechanism (Original -> High contrast grayscale)
            barcodes = pyzbar.decode(image)
            if not barcodes:
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
                enhanced = cv2.convertScaleAbs(gray, alpha=1.5, beta=0)
                barcodes = pyzbar.decode(enhanced)

            cropped_results = []
            
            if barcodes:
                # 5. Filter out QR codes to only keep 1D barcodes
                valid_barcodes = [b for b in barcodes if b.type != 'QRCODE']
                
                for barcode in valid_barcodes:
                    x, y, w, h = barcode.rect
                    
                    # 6. Apply asymmetric padding (extra space at the bottom for text)
                    pad_w = int(w * 0.05)
                    pad_t = int(h * 0.05)
                    pad_b = int(h * 0.25)
                    
                    x1 = max(0, x - pad_w)
                    y1 = max(0, y - pad_t)
                    x2 = min(img_w, x + w + pad_w)
                    y2 = min(img_h, y + h + pad_b)
                    
                    crop = image[y1:y2, x1:x2]

                    # 7. Encode cropped image to Base64
                    if crop is not None and crop.size > 0:
                        _, buffer = cv2.imencode('.jpg', crop)
                        crop_b64 = base64.b64encode(buffer).decode('utf-8')
                        
                        cropped_results.append({
                            "barcode_data": barcode.data.decode('utf-8'),
                            "barcode_type": barcode.type,
                            "image_base64": f"data:image/jpeg;base64,{crop_b64}"
                        })

            return Response({
                "count": len(cropped_results),
                "results": cropped_results,
                "message": "Success" if cropped_results else "No valid 1D barcode found"
            }, status=200)

        except Exception as e:
            return Response({"error": f"Internal server error: {str(e)}"}, status=500)