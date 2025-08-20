from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Q
from .models import Problem, Submission, Leaderboard
from .serializers import (
    ProblemSerializer, SubmissionSerializer, SubmissionCreateSerializer,
    LeaderboardSerializer, UserSerializer
)
from .services import CodeEvaluationService
import threading
from django.shortcuts import render
import google.generativeai as genai
import os
import logging

logger = logging.getLogger(__name__)

def index(request):
    return render(request, 'index.html')

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    first_name = request.data.get('first_name', '')
    last_name = request.data.get('last_name', '')
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
    
    if User.objects.filter(email=email).exists():
        return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name
    )
    
    token, created = Token.objects.get_or_create(user=user)
    
    return Response({
        'token': token.key,
        'user': UserSerializer(user).data
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    
    if user:
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data
        })
    else:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    try:
        request.user.auth_token.delete()
        return Response({'message': 'Successfully logged out'})
    except:
        return Response({'error': 'Error logging out'}, status=status.HTTP_400_BAD_REQUEST)

class ProblemListView(generics.ListAPIView):
    serializer_class = ProblemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = Problem.objects.all()
        difficulty = self.request.query_params.get('difficulty')
        search = self.request.query_params.get('search')
        
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(code__icontains=search)
            )
        
        return queryset.order_by('-created_at')

class ProblemDetailView(generics.RetrieveAPIView):
    queryset = Problem.objects.all()
    serializer_class = ProblemSerializer
    permission_classes = [IsAuthenticated]

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_code(request):
    logger.info(f"Submission received from user {request.user.username}")
    logger.info(f"Submission data: {request.data}")

    serializer = SubmissionCreateSerializer(data=request.data)
    
    if serializer.is_valid():
        submission = serializer.save(user=request.user)
        logger.info(f"Submission saved with id {submission.id}")
        
        # Evaluate submission in background
        evaluation_service = CodeEvaluationService()
        thread = threading.Thread(target=evaluation_service.evaluate_submission, args=(submission,))
        thread.start()
        
        return Response(SubmissionSerializer(submission).data, status=status.HTTP_201_CREATED)
    
    logger.error(f"Submission validation failed: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def get_hint(request):
    try:
        problem_id = request.data.get('problem_id')
        language = request.data.get('language')

        logger.info(f"Hint requested for problem {problem_id} in {language}")

        try:
            problem = Problem.objects.get(pk=problem_id)
        except Problem.DoesNotExist:
            logger.error(f"Problem with id {problem_id} not found")
            return Response({'error': 'Problem not found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            gemini_api_key = os.environ.get('GEMINI_API_KEY')
            if not gemini_api_key:
                logger.error("GEMINI_API_KEY not found in environment variables")
                return Response({'error': 'GEMINI_API_KEY not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            genai.configure(api_key=gemini_api_key)
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = f"""Provide a helpful hint for solving this coding problem. Don't give away the complete solution, but guide the programmer in the right direction.

**Problem:** {problem.name}
**Problem Statement:** {problem.statement}
**Preferred Language:** {language}

Please provide:
1. **Approach Hint**: Suggest the general algorithm or data structure to consider
2. **Key Insight**: Share the main insight needed to solve this problem
3. **Implementation Tip**: Give a specific tip for {language} implementation
4. **Edge Cases**: Mention important edge cases to consider

Keep the hint helpful but not too revealing - the goal is to guide learning, not provide the answer.
"""
            response = model.generate_content(prompt)
            logger.info(f"Successfully generated hint for problem {problem_id}")
            return Response({'hint': response.text})
        except Exception as e:
            logger.exception(f"Error generating hint for problem {problem_id}: {e}")
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.exception(f"An unexpected error occurred in get_hint: {e}")
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SubmissionListView(generics.ListAPIView):
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Submission.objects.filter(user=self.request.user).order_by('-submitted_at')

class SubmissionDetailView(generics.RetrieveAPIView):
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Submission.objects.filter(user=self.request.user)

class LeaderboardView(generics.ListAPIView):
    serializer_class = LeaderboardSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Leaderboard.objects.all().order_by('-score', 'submission_time')

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_stats(request):
    user = request.user
    total_submissions = Submission.objects.filter(user=user).count()
    accepted_submissions = Submission.objects.filter(user=user, verdict='Accepted').count()
    
    stats = {
        'total_submissions': total_submissions,
        'accepted_submissions': accepted_submissions,
        'acceptance_rate': (accepted_submissions / total_submissions * 100) if total_submissions > 0 else 0,
        'problems_solved': Problem.objects.filter(submission__user=user, submission__verdict='Accepted').distinct().count()
    }
    
    return Response(stats)
