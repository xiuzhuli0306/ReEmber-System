from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, renderer_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response

from .models import Detection, ReferenceImage, Location, Zone
from .permissions import IsAdminOrReadOnly
from .serializers import (
    DetectionSerializer,
    ReferenceImageSerializer,
    LocationSerializer,
    ZoneSerializer,
)


@api_view(["GET", "POST"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def product_reference_images(request, product_id):
    if request.method == "GET":
        images = ReferenceImage.objects.filter(product_id=product_id).order_by(
            "-is_primary", "-created_at"
        )
        serializer = ReferenceImageSerializer(images, many=True)
        return Response(serializer.data)

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    image_path = request.data.get("image_path")
    created_by = request.data.get("created_by")

    if created_by in ["", None]:
        created_by = None

    if not image_path:
        return Response(
            {"error": "image_path is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    make_primary = not ReferenceImage.objects.filter(product_id=product_id).exists()

    img = ReferenceImage.objects.create(
        product_id=product_id,
        image_path=image_path,
        is_primary=make_primary,
        created_by=created_by,
    )

    serializer = ReferenceImageSerializer(img)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def reference_image_delete(request, image_id):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    img = get_object_or_404(ReferenceImage, image_id=image_id)

    product_id = img.product_id
    was_primary = img.is_primary
    img.delete()

    if was_primary:
        new_primary = (
            ReferenceImage.objects.filter(product_id=product_id)
            .order_by("-created_at")
            .first()
        )
        if new_primary:
            new_primary.is_primary = True
            new_primary.save(update_fields=["is_primary"])

    return Response({"deleted": True})


@api_view(["POST"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def reference_image_set_primary(request, image_id):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    img = get_object_or_404(ReferenceImage, image_id=image_id)

    with transaction.atomic():
        ReferenceImage.objects.filter(product_id=img.product_id).update(is_primary=False)
        img.is_primary = True
        img.save(update_fields=["is_primary"])

    return Response({"set_primary": True, "image_id": str(img.image_id)})


@api_view(["GET", "POST"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def locations(request):
    if request.method == "GET":
        qs = Location.objects.filter(is_archived=False)
        serializer = LocationSerializer(qs, many=True)
        return Response(serializer.data)

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    serializer = LocationSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "POST"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def zones(request):
    if request.method == "GET":
        qs = Zone.objects.filter(is_archived=False)
        serializer = ZoneSerializer(qs, many=True)
        return Response(serializer.data)

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    serializer = ZoneSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def locations_with_zones(request):
    qs = Location.objects.filter(is_archived=False).prefetch_related("zones")
    serializer = LocationSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(["GET", "PATCH"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def location_detail(request, loc_id):
    loc = get_object_or_404(Location, id=loc_id)

    if request.method == "GET":
        serializer = LocationSerializer(loc)
        return Response(serializer.data)

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    serializer = LocationSerializer(loc, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["PATCH"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def location_archive(request, loc_id):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    loc = get_object_or_404(Location, id=loc_id)
    loc.is_archived = True
    loc.save(update_fields=["is_archived"])
    return Response({"archived": True, "id": str(loc.id)})


@api_view(["GET", "PATCH"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def zone_detail(request, zone_id):
    zone = get_object_or_404(Zone, id=zone_id)

    if request.method == "GET":
        serializer = ZoneSerializer(zone)
        return Response(serializer.data)

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    serializer = ZoneSerializer(zone, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["PATCH"])
@renderer_classes([JSONRenderer])
@permission_classes([IsAuthenticated])
def zone_archive(request, zone_id):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    zone = get_object_or_404(Zone, id=zone_id)
    zone.is_archived = True
    zone.save(update_fields=["is_archived"])
    return Response({"archived": True, "id": str(zone.id)})


class DetectionViewSet(viewsets.ModelViewSet):
    queryset = Detection.objects.all()
    serializer_class = DetectionSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
