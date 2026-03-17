from rest_framework import serializers
from .models import ReferenceImage, Location, Zone, Detection


class ReferenceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReferenceImage
        fields = [
            "image_id",
            "product_id",
            "image_path",
            "is_primary",
            "created_at",
            "created_by",
        ]


class ZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Zone
        fields = ["id", "location", "name", "is_archived", "created_at"]


class LocationSerializer(serializers.ModelSerializer):
    zones = ZoneSerializer(many=True, read_only=True)

    class Meta:
        model = Location
        fields = ["id", "name", "is_archived", "created_at", "zones"]


class DetectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Detection
        fields = "__all__"