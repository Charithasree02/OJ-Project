from django.contrib import admin
from django.urls import path, include
from judge import views as judge_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('judge.urls')),
    path('', judge_views.index, name='index'),
]