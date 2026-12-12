from django.conf import settings
from django.db import models

User = settings.AUTH_USER_MODEL


class Medicine(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='medicines')
    name = models.CharField(max_length=100)
    dose = models.CharField(max_length=100, blank=True)
    time = models.TimeField()
    created = models.DateTimeField(auto_now_add=True)


class CycleSettings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cycle')
    last_period = models.DateField()
    cycle_length = models.PositiveSmallIntegerField(default=28)
    period_length = models.PositiveSmallIntegerField(default=5)


class MoodLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='moods')
    mood = models.CharField(max_length=30)
    created = models.DateTimeField(auto_now_add=True)


class WaterLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='water')
    date = models.DateField()
    glasses = models.PositiveSmallIntegerField(default=0)

    class Meta:
        unique_together = ('user', 'date')


class Note(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notes')
    text = models.CharField(max_length=500)
    created = models.DateTimeField(auto_now_add=True)