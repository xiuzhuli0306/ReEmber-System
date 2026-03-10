import csv
import io
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .services import (
    insert_product,
    get_products,
    get_product_detail,
    update_product,
    soft_delete_product,
    hard_delete_product,
    bulk_upsert_product,
)

# -----------------------
# HELPER FUNCTIONS
# -----------------------

def reorder_rows(rows):
    correct_order = [
        "name",
        "store_id",
        "sku",
        "barcode",
        "brand",
        "category",
        "pack_size",
        "current_stock",
        "low_stock_threshold",
        "notes"
    ]
    for row in rows:
        yield {col: row.get(col) for col in correct_order}

# -----------------------
# CREATE (Manual)
# -----------------------

@api_view(["POST"])
def create_product(request):
    data = request.data

    if not data.get("name") or not data.get("barcode") or not data.get("store_id"):
        return Response({"error": "Missing required fields"}, status=400)

    response = insert_product(
        data.get("name"),
        data.get("store_id"),
        data.get("sku") or "",
        data.get("barcode"),
        data.get("brand"),
        data.get("category"),
        data.get("pack_size"),
        data.get("current_stock") or 0,
        data.get("low_stock_threshold") or 0,
        data.get("notes"),
    )
    
    try:
        result = response.json()
    except Exception:
        result = {"error": "Invalid response from remote API"}

    return Response(response.json(), status=response.status_code)


# -----------------------
# CREATE / UPDATE via CSV
# -----------------------

@api_view(["POST"])
def import_products(request):
    file = request.FILES.get("file")

    if not file:
        return Response({"error": "CSV file required"}, status=400)

    raw_data = file.read()

    for encoding in ["utf-8-sig", "utf-8", "cp1252", "latin-1"]:
        try:
            decoded = raw_data.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        return Response({"error": "Unsupported file encoding"}, status=400)
    
    reader = csv.DictReader(io.StringIO(decoded))

    reordered_rows = reorder_rows(reader)

    for row in reordered_rows:
        create_product(
            row.get("name"),
            row.get("store_id"),
            row.get("sku"),
            row.get("barcode"),
            row.get("brand"),
            row.get("category"),
            row.get("pack_size"),
            row.get("current_stock"),
            row.get("low_stock_threshold"),
            row.get("notes"),
        )

    return Response({"message": "Import completed"})


# -----------------------
# LIST (Pagination + Search + Filter)
# -----------------------

@api_view(["GET"])
def list_products(request):
    page = int(request.GET.get("page", 1))
    page_size = int(request.GET.get("page_size", 10))
    sort = request.GET.get("sort", "id")
    order = request.GET.get("order", "asc")
    search = request.GET.get("search")
    category = request.GET.get("category")
    brand = request.GET.get("brand")

    try:
        data = get_products(page, page_size, sort, order, search, category, brand)
    except Exception as e:
        return Response({"error": "Failed to fetch products", "details": str(e)}, status=500)

    # return Response(data.json(), status=data.status_code)
    return Response({
        "results": data.get("rows", []),
        "count": data.get("count", 0),
    })


# -----------------------
# DETAIL
# -----------------------

@api_view(["GET"])
def product_detail(request, product_id):
    response = get_product_detail(product_id)
    
    try:
        result = response.json()
    except Exception:
        result = {"error": "Failed to fetch product detail"}
    
    return Response(response.json(), status=response.status_code)


# -----------------------
# UPDATE
# -----------------------

@api_view(["PUT"])
def edit_product(request, product_id):
    data = request.data

    response = update_product(
        product_id,
        data.get("name"),
        data.get("store_id"),
        data.get("sku"),
        data.get("barcode"),
        data.get("brand"),
        data.get("category"),
        data.get("pack_size"),
        data.get("current_stock"),
        data.get("low_stock_threshold"),
        data.get("notes"),
    )
    
    try:
        result = response.json()
    except Exception:
        result = {"error": "Failed to update product"}

    return Response(response.json(), status=response.status_code)


# -----------------------
# SOFT DELETE
# -----------------------

@api_view(["PATCH"])
def archive_product(request, product_id):
    response = soft_delete_product(product_id)
    try:
        result = response.json()
    except Exception:
        result = {"error": "Failed to archive product"}
    return Response(response.json(), status=response.status_code)


# -----------------------
# HARD DELETE
# -----------------------

@api_view(["DELETE"])
def delete_product(request, product_id):
    response = hard_delete_product(product_id)
    
    try:
        result = response.json()
    except Exception:
        result = {"error": "Failed to delete product"}
    return Response(response.json(), status=response.status_code)