import datetime

from rest_framework import generics, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Medicine, CycleSettings, MoodLog, WaterLog, Note
from .serializers import (
    RegisterSerializer, MedicineSerializer, CycleSerializer,
    MoodSerializer, NoteSerializer, WaterSerializer,
)


class RegisterView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def post(self, request):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()
        return Response({'id': user.id, 'name': user.first_name}, status=201)


class OwnedViewSet(viewsets.ModelViewSet):
    """Every user only ever sees and changes their own rows."""

    def get_queryset(self):
        return self.queryset.model.objects.filter(user=self.request.user).order_by('-id')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class MedicineViewSet(OwnedViewSet):
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer


class NoteViewSet(OwnedViewSet):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer


class MoodViewSet(OwnedViewSet):
    queryset = MoodLog.objects.all()
    serializer_class = MoodSerializer


class CycleView(APIView):
    def get(self, request):
        c = CycleSettings.objects.filter(user=request.user).first()
        return Response(CycleSerializer(c).data if c else None)

    def put(self, request):
        c = CycleSettings.objects.filter(user=request.user).first()
        s = CycleSerializer(c, data=request.data)
        s.is_valid(raise_exception=True)
        s.save(user=request.user)
        return Response(s.data)


class WaterView(APIView):
    def get(self, request):
        d = request.query_params.get('date', '')
        try:
            day = datetime.date.fromisoformat(d)
        except ValueError:
            return Response({'detail': 'Use date=YYYY-MM-DD.'}, status=400)
        w = WaterLog.objects.filter(user=request.user, date=day).first()
        return Response({'date': d, 'glasses': w.glasses if w else 0})

    def put(self, request):
        s = WaterSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        WaterLog.objects.update_or_create(
            user=request.user, date=s.validated_data['date'],
            defaults={'glasses': s.validated_data['glasses']},
        )
        return Response(s.data)


class MeView(APIView):
    def get(self, request):
        u = request.user
        return Response({'id': u.id, 'name': u.first_name, 'email': u.email})

    def patch(self, request):
        name = str(request.data.get('name', '')).strip()[:60]
        if not name:
            return Response({'detail': 'Name is required.'}, status=400)
        request.user.first_name = name
        request.user.save(update_fields=['first_name'])
        return self.get(request)

    def delete(self, request):
        # Deletes the account and, through CASCADE, all of the user's health data.
        if not request.user.check_password(str(request.data.get('password', ''))):
            return Response({'detail': 'Wrong password.'}, status=400)
        request.user.delete()
        return Response(status=204)