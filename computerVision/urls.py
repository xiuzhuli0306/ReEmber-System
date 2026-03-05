from django.urls import path
from . import views

urlpatterns = [

    path("videos", views.list_videos),

    path("videos/upload", views.upload_video),

    path("videos/<uuid:video_id>", views.get_video),

    path("videos/<uuid:video_id>/rename", views.rename_video),

    path("videos/<uuid:video_id>/delete", views.delete_video),
]