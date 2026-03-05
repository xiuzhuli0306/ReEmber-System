import csv
import io
import os

from rest_framework.decorators import api_view
from rest_framework.response import Response

from api.services import bulk_upsert_product
from .models import CatalogImportJob, ImportJobRow


PRODUCT_FIELDS = {"name", "barcode", "brand", "category", "pack_size", "notes"}
REQUIRED_FIELDS = {"name", "barcode"}


# -----------------------
# Helpers
# -----------------------

def _parse_file(job):
    """Read the staged file and yield (row_number, dict) tuples."""
    job.file.open("rb")
    content = job.file.read()
    job.file.close()

    if job.file_type == CatalogImportJob.FileType.CSV:
        reader = csv.DictReader(io.StringIO(content.decode("utf-8")))
        for i, row in enumerate(reader, start=1):
            yield i, dict(row)
    else:
        try:
            import openpyxl
        except ImportError:
            raise RuntimeError("openpyxl is required for XLSX. Run: pip install openpyxl")
        from io import BytesIO
        wb = openpyxl.load_workbook(BytesIO(content), read_only=True, data_only=True)
        ws = wb.active
        headers = [cell.value for cell in next(ws.iter_rows(min_row=1, max_row=1))]
        for i, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=1):
            yield i, dict(zip(headers, row))


def _validate_row(raw_data, mapping):
    """Apply mapping and validate a single row. Returns (mapped_data, severity, messages)."""
    messages = []
    mapped = {}

    for col_header, field_name in mapping.items():
        value = raw_data.get(col_header)
        if value is not None:
            mapped[field_name] = str(value).strip()

    for field in REQUIRED_FIELDS:
        if not mapped.get(field):
            messages.append(f"Missing required field: '{field}'")

    unknown = set(mapped.keys()) - PRODUCT_FIELDS
    for f in unknown:
        messages.append(f"Unknown field in mapping: '{f}'")

    severity = ImportJobRow.Severity.ERROR if messages else ImportJobRow.Severity.OK
    return mapped, severity, messages


# -----------------------
# CREATE
# -----------------------

@api_view(["POST"])
def create_import_job(request):
    """Upload a CSV/XLSX and create a staged import job."""
    file = request.FILES.get("file")
    if not file:
        return Response({"error": "File required"}, status=400)

    filename = file.name.lower()
    if filename.endswith(".csv"):
        file_type = CatalogImportJob.FileType.CSV
    elif filename.endswith(".xlsx"):
        file_type = CatalogImportJob.FileType.XLSX
    else:
        return Response({"error": "Only CSV and XLSX files are supported"}, status=400)

    mapping_config = request.data.get("mapping_config", {})

    job = CatalogImportJob.objects.create(
        uploaded_by=request.user if request.user.is_authenticated else None,
        original_filename=file.name,
        file=file,
        file_type=file_type,
        mapping_config=mapping_config,
        status=CatalogImportJob.Status.STAGED,
    )

    return Response({
        "job_id": str(job.job_id),
        "status": job.status,
        "original_filename": job.original_filename,
        "file_type": job.file_type,
    }, status=201)


# -----------------------
# READ — List
# -----------------------

@api_view(["GET"])
def list_import_jobs(request):
    jobs = CatalogImportJob.objects.order_by("-created_at").values(
        "job_id", "original_filename", "file_type", "status",
        "total_rows", "valid_rows", "error_rows", "created_at", "updated_at",
    )
    return Response({"jobs": list(jobs)})


# -----------------------
# READ — Detail
# -----------------------

@api_view(["GET"])
def get_import_job(request, job_id):
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    return Response({
        "job_id": str(job.job_id),
        "original_filename": job.original_filename,
        "file_type": job.file_type,
        "status": job.status,
        "mapping_config": job.mapping_config,
        "total_rows": job.total_rows,
        "valid_rows": job.valid_rows,
        "error_rows": job.error_rows,
        "created_at": job.created_at,
        "updated_at": job.updated_at,
    })


# -----------------------
# READ — Row Report
# -----------------------

@api_view(["GET"])
def get_job_rows(request, job_id):
    """Full error/warning report for a job. Filter by ?severity=ok|warning|error."""
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    rows_qs = job.rows.all()
    severity = request.GET.get("severity")
    if severity:
        rows_qs = rows_qs.filter(severity=severity)

    rows = rows_qs.values("id", "row_number", "raw_data", "mapped_data", "severity", "messages")
    return Response({"job_id": str(job.job_id), "rows": list(rows)})


# -----------------------
# READ — Preview
# -----------------------

@api_view(["GET"])
def preview_import_job(request, job_id):
    """Return the first N rows (default 20) without running full validation."""
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    limit = int(request.GET.get("limit", 20))
    rows = job.rows.all()[:limit]
    data = [
        {
            "row_number": r.row_number,
            "raw_data": r.raw_data,
            "mapped_data": r.mapped_data,
            "severity": r.severity,
            "messages": r.messages,
        }
        for r in rows
    ]
    return Response({"job_id": str(job.job_id), "preview": data})


# -----------------------
# UPDATE — Validate
# -----------------------

@api_view(["PATCH"])
def validate_import_job(request, job_id):
    """(Re-)run validation. Accepts optional { mapping_config } to update mapping first."""
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    if job.status == CatalogImportJob.Status.APPLIED:
        return Response({"error": "Cannot re-validate an already applied job"}, status=400)
    if job.status == CatalogImportJob.Status.CANCELLED:
        return Response({"error": "Cannot re-validate a cancelled job"}, status=400)

    new_mapping = request.data.get("mapping_config")
    if new_mapping is not None:
        job.mapping_config = new_mapping

    job.rows.all().delete()

    try:
        parsed = list(_parse_file(job))
    except Exception as e:
        return Response({"error": f"Failed to parse file: {e}"}, status=500)

    total = 0
    errors = 0
    row_objects = []

    for row_number, raw_data in parsed:
        total += 1
        mapped, severity, messages = _validate_row(raw_data, job.mapping_config)
        if severity == ImportJobRow.Severity.ERROR:
            errors += 1
        row_objects.append(ImportJobRow(
            job=job,
            row_number=row_number,
            raw_data=raw_data,
            mapped_data=mapped,
            severity=severity,
            messages=messages,
        ))

    ImportJobRow.objects.bulk_create(row_objects)

    job.total_rows = total
    job.error_rows = errors
    job.valid_rows = total - errors
    job.status = CatalogImportJob.Status.VALIDATED
    job.save()

    return Response({
        "job_id": str(job.job_id),
        "status": job.status,
        "total_rows": job.total_rows,
        "valid_rows": job.valid_rows,
        "error_rows": job.error_rows,
    })


# -----------------------
# UPDATE — Apply
# -----------------------

@api_view(["PATCH"])
def apply_import_job(request, job_id):
    """Write validated rows to the products table (VALIDATED → APPLIED)."""
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    if job.status != CatalogImportJob.Status.VALIDATED:
        return Response({"error": "Job must be validated before applying"}, status=400)

    good_rows = job.rows.filter(severity=ImportJobRow.Severity.OK)
    applied = 0
    failed = 0

    for row in good_rows:
        d = row.mapped_data or {}
        try:
            bulk_upsert_product(
                d.get("name"),
                d.get("barcode"),
                d.get("brand"),
                d.get("category"),
                d.get("pack_size"),
                d.get("notes"),
            )
            applied += 1
        except Exception:
            failed += 1

    job.status = CatalogImportJob.Status.APPLIED
    job.save()

    return Response({
        "job_id": str(job.job_id),
        "status": job.status,
        "applied": applied,
        "failed": failed,
    })


# -----------------------
# UPDATE — Cancel
# -----------------------

@api_view(["PATCH"])
def cancel_import_job(request, job_id):
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    if job.status == CatalogImportJob.Status.APPLIED:
        return Response({"error": "Cannot cancel an already applied job"}, status=400)

    job.status = CatalogImportJob.Status.CANCELLED
    job.save()

    return Response({"job_id": str(job.job_id), "status": job.status})


# -----------------------
# DELETE
# -----------------------

@api_view(["DELETE"])
def delete_import_job(request, job_id):
    """Delete the job and remove its staged file from storage."""
    try:
        job = CatalogImportJob.objects.get(job_id=job_id)
    except CatalogImportJob.DoesNotExist:
        return Response({"error": "Job not found"}, status=404)

    if job.file and os.path.isfile(job.file.path):
        os.remove(job.file.path)

    job.delete()
    return Response({"message": "Import job deleted"}, status=204)
