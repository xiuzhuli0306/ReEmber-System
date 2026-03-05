import uuid
from django.db import models
from django.conf import settings


class Video(models.Model):

    class Status(models.TextChoices):
        UPLOADED = "uploaded", "Uploaded"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    video_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

 
# store

    uploader = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="uploaded_videos"
    )

    s3_key = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.UPLOADED
    )

    failure_reason = models.TextField(
        null=True,
        blank=True
    )

    # result
    analysis_result = models.JSONField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.video_id} - {self.status}"