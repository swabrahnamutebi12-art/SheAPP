from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register('medicines', views.MedicineViewSet, basename='medicine')
router.register('notes', views.NoteViewSet, basename='note')
router.register('moods', views.MoodViewSet, basename='mood')

urlpatterns = [
    path('register/', views.RegisterView.as_view()),
    path('login/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    path('me/', views.MeView.as_view()),
    path('cycle/', views.CycleView.as_view()),
    path('water/', views.WaterView.as_view()),
    path('', include(router.urls)),
]
