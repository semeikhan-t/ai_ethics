from django.urls import include, path, re_path

from .views import serve_frontend

urlpatterns = [
    path("api/", include("game.urls")),
    re_path(r"^.*$", serve_frontend),
]
