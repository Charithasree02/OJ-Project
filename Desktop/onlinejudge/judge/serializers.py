from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Problem, TestCase, Submission, Leaderboard

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class TestCaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestCase
        fields = ['id', 'input', 'output', 'is_sample']

class ProblemSerializer(serializers.ModelSerializer):
    test_cases = TestCaseSerializer(many=True, read_only=True)
    sample_test_cases = serializers.SerializerMethodField()
    
    class Meta:
        model = Problem
        fields = ['id', 'name', 'statement', 'difficulty', 'code', 'created_at', 'test_cases', 'sample_test_cases']
    
    def get_sample_test_cases(self, obj):
        sample_cases = obj.test_cases.filter(is_sample=True)
        return TestCaseSerializer(sample_cases, many=True).data

class SubmissionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    problem = ProblemSerializer(read_only=True)
    
    class Meta:
        model = Submission
        fields = ['id', 'user', 'problem', 'code', 'language', 'verdict', 'execution_time', 'memory_used', 'submitted_at', 'gemini_feedback']

class SubmissionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Submission
        fields = ['problem', 'code', 'language']

class LeaderboardSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    problem = ProblemSerializer(read_only=True)
    
    class Meta:
        model = Leaderboard
        fields = ['user', 'problem', 'score', 'submission_time']
