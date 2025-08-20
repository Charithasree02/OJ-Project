from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login, name='login'),
    path('auth/logout/', views.logout, name='logout'),
    path('problems/', views.ProblemListView.as_view(), name='problem-list'),
    path('problems/<int:pk>/', views.ProblemDetailView.as_view(), name='problem-detail'),
    path('submit/', views.submit_code, name='submit-code'),
    path('submissions/', views.SubmissionListView.as_view(), name='submission-list'),
    path('submissions/<int:pk>/', views.SubmissionDetailView.as_view(), name='submission-detail'),
    path('leaderboard/', views.LeaderboardView.as_view(), name='leaderboard'),
    path('stats/', views.user_stats, name='user-stats'),
    path('get_hint/', views.get_hint, name='get_hint'),
]
