from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Medicine, CycleSettings, MoodLog, Note

User = get_user_model()


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=60)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, data):
        return User.objects.create_user(
            username=data['email'], email=data['email'],
            password=data['password'], first_name=data['name'],
        )


class MedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medicine
        fields = ('id', 'name', 'dose', 'time')


class CycleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CycleSettings
        fields = ('last_period', 'cycle_length', 'period_length')

    def validate_cycle_length(self, v):
        if not 21 <= v <= 40:
            raise serializers.ValidationError('Cycle length must be 21 to 40 days.')
        return v

    def validate_period_length(self, v):
        if not 2 <= v <= 10:
            raise serializers.ValidationError('Period length must be 2 to 10 days.')
        return v


class MoodSerializer(serializers.ModelSerializer):
    class Meta:
        model = MoodLog
        fields = ('id', 'mood', 'created')
        read_only_fields = ('created',)


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ('id', 'text', 'created')
        read_only_fields = ('created',)


class WaterSerializer(serializers.Serializer):
    date = serializers.DateField()
    glasses = serializers.IntegerField(min_value=0, max_value=12)