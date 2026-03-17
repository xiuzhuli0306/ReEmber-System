from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .views import DetectionViewSet

router = DefaultRouter()
router.register(r'detections', DetectionViewSet, basename='detection')

urlpatterns = [
    path("products/<int:product_id>/reference-images/", views.product_reference_images),
    path("reference-images/<uuid:image_id>/", views.reference_image_delete),
    path("reference-images/<uuid:image_id>/set-primary/", views.reference_image_set_primary),

    path("locations/", views.locations),
    path("locations/<uuid:loc_id>/", views.location_detail),
    path("locations/<uuid:loc_id>/archive/", views.location_archive),

    path("zones/", views.zones),
    path("zones/<uuid:zone_id>/", views.zone_detail),
    path("zones/<uuid:zone_id>/archive/", views.zone_archive),

    path("locations-with-zones/", views.locations_with_zones),
    path("", include(router.urls)),
]