import os
import django
from django.core.management import execute_from_command_line

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'online_judge.settings')
django.setup()

from django.contrib.auth.models import User
from judge.models import Problem, TestCase

# Create superuser
def create_superuser():
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("Superuser created: username=admin, password=admin123")

# Create sample problems
def create_sample_problems():
    if not Problem.objects.exists():
        # Problem 1: Two Sum
        problem1 = Problem.objects.create(
            name="Two Sum",
            statement="""Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].""",
            difficulty="Easy",
            code="TWO_SUM",
            created_by=User.objects.get(username='admin')
        )
        
        # Test cases for Two Sum
        TestCase.objects.create(
            problem=problem1,
            input="[2,7,11,15]\n9",
            output="[0,1]",
            is_sample=True
        )
        TestCase.objects.create(
            problem=problem1,
            input="[3,2,4]\n6",
            output="[1,2]",
            is_sample=False
        )
        
        # Problem 2: Palindrome Check
        problem2 = Problem.objects.create(
            name="Palindrome Check",
            statement="""Given a string s, return true if it is a palindrome, or false otherwise.

A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.

Example:
Input: s = "A man, a plan, a canal: Panama"
Output: true
Explanation: "amanaplanacanalpanama" is a palindrome.""",
            difficulty="Easy",
            code="PALINDROME",
            created_by=User.objects.get(username='admin')
        )
        
        # Test cases for Palindrome
        TestCase.objects.create(
            problem=problem2,
            input="A man, a plan, a canal: Panama",
            output="true",
            is_sample=True
        )
        TestCase.objects.create(
            problem=problem2,
            input="race a car",
            output="false",
            is_sample=False
        )
        
        print("Sample problems created successfully!")

if __name__ == "__main__":
    create_superuser()
    create_sample_problems()
