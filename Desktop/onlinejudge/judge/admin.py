from django.contrib import admin
from .models import Problem, TestCase, Submission, Leaderboard

@admin.register(Problem)
class ProblemAdmin(admin.ModelAdmin):
    list_display = ['name', 'difficulty', 'code', 'created_by', 'created_at']
    list_filter = ['difficulty', 'created_at']
    search_fields = ['name', 'code']

@admin.register(TestCase)
class TestCaseAdmin(admin.ModelAdmin):
    list_display = ['problem', 'is_sample']
    list_filter = ['is_sample', 'problem']

@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ['user', 'problem', 'language', 'verdict', 'submitted_at']
    list_filter = ['verdict', 'language', 'submitted_at']
    readonly_fields = ['submitted_at']

@admin.register(Leaderboard)
class LeaderboardAdmin(admin.ModelAdmin):
    list_display = ['user', 'problem', 'score', 'submission_time']
    list_filter = ['submission_time']
