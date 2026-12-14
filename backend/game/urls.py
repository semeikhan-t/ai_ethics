from django.urls import path

from . import views

urlpatterns = [
    path("chat", views.chat),
    path("stats", views.stats),
    path("admin/level", views.set_level),
    path("admin/reset", views.reset),
    path("health", views.health),
    path("model-status", views.model_status_view),
]
