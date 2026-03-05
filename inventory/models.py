from django.db import models
import uuid


class ReferenceImage(models.Model):
    image_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    product_id = models.UUIDField()

    image_path = models.CharField(max_length=255)

    is_primary = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    created_by = models.UUIDField(null=True, blank=True)

    class Meta:
        db_table = "reference_images"

    def __str__(self):
        return f"{self.image_id} -> {self.product_id}"
