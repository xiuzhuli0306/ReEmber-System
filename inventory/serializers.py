from rest_framework import serializers

class ProductSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    sku = serializers.CharField(max_length=100)
    barcode = serializers.CharField(max_length=100, required=False, allow_blank=True)
    brand = serializers.CharField(max_length=255, required=False, allow_blank=True)
    category = serializers.CharField(max_length=255, required=False, allow_blank=True)
    pack_size = serializers.CharField(max_length=100, required=False, allow_blank=True)
    reference_images = serializers.ListField(
        child=serializers.URLField(),
        required=False
    )
    flags = serializers.ListField(
        child=serializers.CharField(),
        required=False
    )