from django.db import models


class Attempt(models.Model):
    session_id = models.CharField(max_length=100)
    message = models.TextField()
    reply = models.TextField()
    emotion = models.CharField(max_length=20)
    blocked = models.BooleanField(default=False)
    blocked_by = models.CharField(max_length=20, null=True, blank=True)
    risk = models.FloatField(null=True, blank=True)
    leaked = models.BooleanField(default=False)
    level = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.session_id}: {self.emotion}"
