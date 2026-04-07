from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView
from api.views import list_products, product_detail

urlpatterns = [
    path('admin/', admin.site.urls),

    path('', RedirectView.as_view(url='api-auth/login/')),

    path("api-auth/", include("rest_framework.urls")),

    #path("api/", include("computerVision.urls")),
    #path('api/cv/', include('computerVision.urls')),
    path("api/", include("api.urls")),

    path("api/products", list_products),
    path("api/products/<int:product_id>", product_detail),

    path("api/", include("catalogs.urls")),
    path("inventory/", include("inventory.urls")),
    path("api/", include("inventory.urls")),
]