import google.generativeai as genai
from django.conf import settings
import time
import random
import subprocess
import tempfile
import os

# Configure Gemini AI
genai.configure(api_key=settings.GEMINI_API_KEY)

class CodeEvaluationService:
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-1.5-flash') # Ensure correct model name
    
    def evaluate_submission(self, submission):
        """Evaluate a code submission against test cases"""
        try:
            # Get test cases for the problem
            test_cases = submission.problem.test_cases.all()
            
            if not test_cases:
                submission.verdict = 'No Test Cases'
                submission.save()
                return
            
            # Run code against test cases
            passed_tests = 0
            total_tests = len(test_cases)
            
            # --- IMPORTANT: This is a SIMULATED code execution. ---
            # For a real online judge, you would need a secure, sandboxed
            # environment (e.g., Docker containers) to execute user code
            # safely and accurately. This current implementation is for
            # demonstration purposes and is NOT suitable for production
            # where arbitrary user code is executed.
            # -----------------------------------------------------
            
            for test_case in test_cases:
                result = self._run_code(submission.code, submission.language, test_case.input)
                
                if result['status'] == 'success':
                    if result['output'].strip() == test_case.output.strip():
                        passed_tests += 1
                    else:
                        submission.verdict = 'Wrong Answer'
                        break
                elif result['status'] == 'timeout':
                    submission.verdict = 'Time Limit Exceeded'
                    break
                elif result['status'] == 'error':
                    submission.verdict = 'Runtime Error'
                    break
            
            if passed_tests == total_tests:
                submission.verdict = 'Accepted'
            
            # Simulate execution time and memory (replace with actual metrics from sandbox)
            submission.execution_time = random.uniform(0.1, 2.0)
            submission.memory_used = random.randint(1024, 8192)
            
            # Get Gemini feedback
            submission.gemini_feedback = self._get_gemini_feedback(submission)
            
            submission.save()
            
        except Exception as e:
            submission.verdict = 'System Error'
            submission.save()
    
    def _run_code(self, code, language, input_data):
        """Run code in a simulated environment (NOT SECURE FOR PRODUCTION)"""
        try:
            # This is a simplified simulation
            # In production, you would use Docker containers or a similar sandbox
            
            if language == 'python':
                return self._run_python_code(code, input_data)
            elif language == 'cpp':
                # Placeholder for C++ execution
                return {'status': 'success', 'output': 'Simulated C++ output'}
            elif language == 'java':
                # Placeholder for Java execution
                return {'status': 'success', 'output': 'Simulated Java output'}
            elif language == 'javascript':
                # Placeholder for JavaScript execution
                return {'status': 'success', 'output': 'Simulated JavaScript output'}
            else:
                return {'status': 'error', 'output': 'Unsupported language'}
                
        except Exception as e:
            return {'status': 'error', 'output': str(e)}
    
    def _run_python_code(self, code, input_data):
        """Run Python code safely (simplified version - NOT SECURE FOR PRODUCTION)"""
        try:
            # Create a temporary file
            with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
                f.write(code)
                temp_file = f.name
            
            # Run the code with timeout
            # WARNING: This is not a secure sandbox. Malicious code could harm your system.
            # For production, use a containerized environment (e.g., Docker).
            result = subprocess.run(
                ['python', temp_file],
                input=input_data.encode('utf-8'),
                capture_output=True,
                timeout=5
            )
            
            # Clean up
            os.unlink(temp_file)
            
            if result.returncode == 0:
                return {'status': 'success', 'output': result.stdout.decode('utf-8')}
            else:
                return {'status': 'error', 'output': result.stderr.decode('utf-8')}
                
        except subprocess.TimeoutExpired:
            return {'status': 'timeout', 'output': 'Time limit exceeded'}
        except Exception as e:
            return {'status': 'error', 'output': str(e)}
    
    def _get_gemini_feedback(self, submission):
        """Get AI feedback from Gemini"""
        try:
            prompt = f"""
            Analyze this code submission for a coding problem:
            
            Problem: {submission.problem.name}
            Language: {submission.language}
            Verdict: {submission.verdict}
            
            Code:
            {submission.code}
            
            Please provide:
            1. Code quality feedback
            2. Suggestions for improvement
            3. Common mistakes to avoid
            4. Alternative approaches if applicable
            
            Keep the feedback constructive and educational.
            """
            
            response = self.model.generate_content(prompt)
            return response.text
            
        except Exception as e:
            return f"Unable to generate feedback: {str(e)}"
