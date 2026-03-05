from django.urls import path
from .views import (
    create_product,
    list_products,
    product_detail,
    edit_product,
    archive_product,
    delete_product,
    import_products,
)

urlpatterns = [
    # CREATE
    path("products/", create_product),
    path("products/import/", import_products),

    # READ
    path("products/list/", list_products),
    path("products/<int:product_id>/", product_detail),
    

    # UPDATE
    path("products/<int:product_id>/edit/", edit_product),

    # DELETE
    path("products/<int:product_id>/archive/", archive_product),
    path("products/<int:product_id>/delete/", delete_product),
]