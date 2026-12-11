from pathlib import Path

from django.http import Http404, HttpResponse


def serve_frontend(request):
    index = Path(__file__).resolve().parent.parent / "staticfiles" / "index.html"
    if not index.is_file():
        raise Http404("Сначала соберите интерфейс: cd frontend && npm run build")
    return HttpResponse(index.read_text(encoding="utf-8"), content_type="text/html")
