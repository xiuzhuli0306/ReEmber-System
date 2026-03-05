import uuid
from django.db import models
from django.conf import settings


class CatalogImportJob(models.Model):

    class Status(models.TextChoices):
        STAGED    = "staged",    "Staged"
        VALIDATED = "validated", "Validated"
        APPLIED   = "applied",   "Applied"
        CANCELLED = "cancelled", "Cancelled"

    class FileType(models.TextChoices):
        CSV  = "csv",  "CSV"
        XLSX = "xlsx", "XLSX"

    job_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="catalog_import_jobs",
    )

    original_filename = models.CharField(max_length=255)

    file = models.FileField(upload_to="catalog_imports/")

    file_type = models.CharField(
        max_length=4,
        choices=FileType.choices,
    )

    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.STAGED,
    )

    # Maps CSV/XLSX column headers → product field names.
    # e.g. {"Product Name": "name", "UPC": "barcode"}
    mapping_config = models.JSONField(default=dict, blank=True)

    # Summary counters — populated after validation runs.
    total_rows = models.IntegerField(null=True, blank=True)
    valid_rows = models.IntegerField(null=True, blank=True)
    error_rows = models.IntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.original_filename} [{self.status}] — {self.job_id}"


class ImportJobRow(models.Model):

    class Severity(models.TextChoices):
        OK      = "ok",      "OK"
        WARNING = "warning", "Warning"
        ERROR   = "error",   "Error"

    job = models.ForeignKey(
        CatalogImportJob,
        on_delete=models.CASCADE,
        related_name="rows",
    )

    row_number = models.IntegerField()

    # The raw values from the file, keyed by original column header.
    raw_data = models.JSONField()

    # The values after mapping is applied, keyed by product field name.
    # Null until validation runs.
    mapped_data = models.JSONField(null=True, blank=True)

    severity = models.CharField(
        max_length=7,
        choices=Severity.choices,
        default=Severity.OK,
    )

    # List of human-readable error/warning strings for this row.
    messages = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["row_number"]

    def __str__(self):
        return f"Job {self.job_id} — row {self.row_number} [{self.severity}]"
