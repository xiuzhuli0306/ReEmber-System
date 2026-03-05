from django.urls import path
from . import views

urlpatterns = [
    path("products/<uuid:product_id>/reference-images/", views.product_reference_images),
    path("reference-images/<uuid:image_id>/", views.reference_image_delete),
    path("reference-images/<uuid:image_id>/set-primary/", views.reference_image_set_primary),
]
