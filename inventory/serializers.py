from rest_framework import serializers
from .models import Location, Zone

class ZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Zone
        fields = ["id", "location", "name", "is_archived", "created_at"]

class LocationSerializer(serializers.ModelSerializer):
    zones = ZoneSerializer(many=True, read_only=True)

    class Meta:
        model = Location
        fields = ["id", "name", "is_archived", "created_at", "zones"]