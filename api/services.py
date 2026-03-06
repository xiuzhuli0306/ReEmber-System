import requests
from urllib.parse import quote
from django.conf import settings


def escape_sql(value: str) -> str:
    if value is None:
        return ""
    return str(value).replace("'", "''")


def execute_sql(sql: str):
    encoded_sql = quote(sql)
    response = requests.get(
        f"{settings.REMOTE_SQL_API_URL}api/database/query?sql={encoded_sql}",
        timeout=settings.REMOTE_SQL_TIMEOUT,
    )
    return response


# -----------------------
# CREATE
# -----------------------

def insert_product(name, barcode, brand, category, pack_size, notes):
    sql = f"""
        INSERT INTO products (name, barcode, brand, category, pack_size, notes, is_deleted)
        VALUES (
            '{escape_sql(name)}',
            '{escape_sql(barcode)}',
            '{escape_sql(brand)}',
            '{escape_sql(category)}',
            '{escape_sql(pack_size)}',
            '{escape_sql(notes)}',
            FALSE
        )
    """
    return execute_sql(sql)

def bulk_upsert_product(name, barcode, brand, category, pack_size, notes):
    sql = f"""
        INSERT INTO products (name, barcode, brand, category, pack_size, notes, is_deleted)
        VALUES (
            '{escape_sql(name)}',
            '{escape_sql(barcode)}',
            '{escape_sql(brand)}',
            '{escape_sql(category)}',
            '{escape_sql(pack_size)}',
            '{escape_sql(notes)}',
            FALSE
        )
        ON CONFLICT (barcode)
        DO UPDATE SET
            name = EXCLUDED.name,
            brand = EXCLUDED.brand,
            category = EXCLUDED.category,
            pack_size = EXCLUDED.pack_size,
            notes = EXCLUDED.notes
    """
    return execute_sql(sql)


# -----------------------
# READ
# -----------------------

def get_products(page=1, page_size=10, sort="id", order="asc", search=None, category=None, brand=None):
    offset = (page - 1) * page_size

    where_clauses = ["is_deleted = FALSE"]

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

    count_sql = f"SELECT COUNT(*) AS total FROM products WHERE {where_sql}"
    count_response = execute_sql(count_sql)
    total_count = count_response.json().get("rows", [{}])[0].get("total", 0)
    sql = f"""
        SELECT *
        FROM products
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

def get_product_detail(product_id):
    sql = f"""
        SELECT *
        FROM products
        WHERE id = {product_id}
        AND is_deleted = FALSE
    """
    return execute_sql(sql)


# -----------------------
# UPDATE
# -----------------------

def update_product(product_id, name, barcode, brand, category, pack_size):
    sql = f"""
        UPDATE products
        SET
            name = '{escape_sql(name)}',
            barcode = '{escape_sql(barcode)}',
            brand = '{escape_sql(brand)}',
            category = '{escape_sql(category)}',
            pack_size = '{escape_sql(pack_size)}'
        WHERE id = {product_id}
        AND is_deleted = FALSE
    """
    return execute_sql(sql)


# -----------------------
# DELETE
# -----------------------

def soft_delete_product(product_id):
    sql = f"""
        UPDATE products
        SET is_deleted = TRUE
        WHERE id = {product_id}
    """
    return execute_sql(sql)

def hard_delete_product(product_id):
    sql = f"""
        DELETE FROM products
        WHERE id = {product_id}
    """
    return execute_sql(sql)