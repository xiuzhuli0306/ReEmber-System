from django.urls import path
from . import views

urlpatterns = [
    # List / Create
    path("catalog/imports/",                               views.list_import_jobs,    name="list_import_jobs"),
    path("catalog/imports/create/",                        views.create_import_job,   name="create_import_job"),

    # Detail / Preview / Report
    path("catalog/imports/<uuid:job_id>/",                 views.get_import_job,      name="get_import_job"),
    path("catalog/imports/<uuid:job_id>/preview/",         views.preview_import_job,  name="preview_import_job"),
    path("catalog/imports/<uuid:job_id>/rows/",            views.get_job_rows,        name="get_job_rows"),

    # Actions
    path("catalog/imports/<uuid:job_id>/validate/",        views.validate_import_job, name="validate_import_job"),
    path("catalog/imports/<uuid:job_id>/apply/",           views.apply_import_job,    name="apply_import_job"),
    path("catalog/imports/<uuid:job_id>/cancel/",          views.cancel_import_job,   name="cancel_import_job"),
    path("catalog/imports/<uuid:job_id>/delete/",          views.delete_import_job,   name="delete_import_job"),
]
