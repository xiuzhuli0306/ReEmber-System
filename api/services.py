import requests
from urllib.parse import quote
from django.conf import settings


def escape_sql(value: str) -> str:
    if value is None or value == "":
        return "NULL"
    return str(value).replace("'", "''")


def execute_sql(sql: str):
    encoded_sql = quote(sql)
    base_url = settings.REMOTE_SQL_API_URL.rstrip("/")
    url = f"{base_url}/api/database/query?sql={encoded_sql}"

    response = requests.get(
        url,
        timeout=settings.REMOTE_SQL_TIMEOUT,
    )
    print("SQL:", sql)
    print("Status:", response.status_code)
    print("Response:", response.text)
    return response


# -----------------------
# CREATE
# -----------------------

def insert_product(name, store_id, sku, barcode, brand, category, pack_size, current_stock, low_stock_threshold, notes):
    sql = f"""
        INSERT INTO items (name, store_id, sku, barcode, brand, category, pack_size, current_stock, low_stock_threshold, notes, is_archived)
        VALUES (
            '{escape_sql(name)}',
            '{escape_sql(store_id)}',
            '{escape_sql(sku)}',
            '{escape_sql(barcode)}',
            '{escape_sql(brand)}',
            '{escape_sql(category)}',
            '{escape_sql(pack_size)}',
            '{escape_sql(current_stock)}',
            '{escape_sql(low_stock_threshold)}',
            '{escape_sql(notes)}',
            FALSE
        )
        ON CONFLICT (barcode)
        DO UPDATE SET
            name = EXCLUDED.name,
            store_id = EXCLUDED.store_id,
            sku = EXCLUDED.sku,
            brand = EXCLUDED.brand,
            category = EXCLUDED.category,
            pack_size = EXCLUDED.pack_size,
            current_stock = EXCLUDED.current_stock,
            low_stock_threshold = EXCLUDED.low_stock_threshold,
            notes = EXCLUDED.notes
    """
    return execute_sql(sql)

def bulk_upsert_product(name, store_id, sku, barcode, brand, category, pack_size, current_stock, low_stock_threshold, notes):
    sql = f"""
        INSERT INTO items (name, store_id, sku, barcode, brand, category, pack_size, current_stock, low_stock_threshold, notes, is_archived)
        VALUES (
            '{escape_sql(name)}',
            '{escape_sql(store_id)}',
            '{escape_sql(sku)}',
            '{escape_sql(barcode)}',
            '{escape_sql(brand)}',
            '{escape_sql(category)}',
            '{escape_sql(pack_size)}',
            '{escape_sql(current_stock)}',
            '{escape_sql(low_stock_threshold)}',
            '{escape_sql(notes)}',
            FALSE
        )
        ON CONFLICT (barcode)
        DO UPDATE SET
            name = EXCLUDED.name,
            store_id = EXCLUDED.store_id,
            sku = EXCLUDED.sku,
            brand = EXCLUDED.brand,
            category = EXCLUDED.category,
            pack_size = EXCLUDED.pack_size,
            current_stock = EXCLUDED.current_stock,
            low_stock_threshold = EXCLUDED.low_stock_threshold,
            notes = EXCLUDED.notes
    """
    return execute_sql(sql)


# -----------------------
# READ
# -----------------------

def get_products(page=1, page_size=10, sort="id", order="asc", search=None, category=None, brand=None):
    offset = (page - 1) * page_size

    where_clauses = ["is_archived = FALSE"]

    if search:
        search = escape_sql(search)
        where_clauses.append(
            f"(name ILIKE '%{search}%' OR barcode ILIKE '%{search}%' OR brand ILIKE '%{search}%')"
        )

    if category:
        where_clauses.append(f"category = '{escape_sql(category)}'")

    if brand:
        where_clauses.append(f"brand = '{escape_sql(brand)}'")

    where_sql = " AND ".join(where_clauses)

    count_sql = f"SELECT COUNT(*) AS total FROM items WHERE {where_sql}"
    count_response = execute_sql(count_sql)
    total_count = count_response.json().get("rows", [{}])[0].get("total", 0)
    sql = f"""
        SELECT
            id,
            name,
            barcode,
            brand,
            category,
            pack_size,
            notes,
            store_id,
            sku,
            current_stock,
            low_stock_threshold
        FROM items
        WHERE {where_sql}
        ORDER BY {sort} {order}
        LIMIT {page_size}
        OFFSET {offset}
    """
    # return execute_sql(sql)
    rows_response = execute_sql(sql)
    try:
        rows = rows_response.json().get("rows", [])
    except Exception:
        rows = []

    return {
        "rows": rows,
        "count": total_count
    }

def get_product_detail(id):
    sql = f"""
        SELECT
            name,
            barcode,
            brand,
            category,
            pack_size,
            notes,
            store_id,
            sku,
            current_stock,
            low_stock_threshold
        FROM items
        WHERE id = {id}
        AND is_archived = FALSE
    """
    return execute_sql(sql)


# -----------------------
# UPDATE
# -----------------------

def update_product(id, name, store_id, sku, barcode, brand, category, pack_size, current_stock, low_stock_threshold, notes):
    sql = f"""
        UPDATE items
        SET
            name = '{escape_sql(name)}',
            store_id = '{escape_sql(store_id)}',
            sku = '{escape_sql(sku)}',
            barcode = '{escape_sql(barcode)}',
            brand = '{escape_sql(brand)}',
            category = '{escape_sql(category)}',
            pack_size = '{escape_sql(pack_size)}',
            current_stock = '{escape_sql(current_stock)}',
            low_stock_threshold = '{escape_sql(low_stock_threshold)}',
            notes = '{escape_sql(notes)}'
        WHERE id = {id}
        AND is_archived = FALSE;
    """
    return execute_sql(sql)


# -----------------------
# DELETE
# -----------------------

def soft_delete_product(id):
    sql = f"""
        UPDATE items
        SET is_archived = TRUE
        WHERE id = {id};
    """
    return execute_sql(sql)

# Needs to be admin restricted
def hard_delete_product(id):
    sql = f"""
        DELETE FROM items
        WHERE id = {id};
    """
    return execute_sql(sql)