import { geminiService } from "./geminiApi";

const BACKEND_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000/api";

interface TestCase {
  id: number;
  input: string;
  output: string;
  is_sample: boolean;
}

interface Problem {
  id: number;
  name: string;
  statement: string;
  difficulty: "Easy" | "Medium" | "Hard";
  code: string;
  created_at: string;
  sample_test_cases: TestCase[];
}

interface Submission {
  id: number;
  problem: {
    id: number;
    name: string;
    difficulty: string;
    statement: string; // Added for Gemini feedback context
  };
  code: string;
  language: string;
  verdict: string;
  execution_time: number | null;
  memory_used: number | null;
  submitted_at: string;
  gemini_feedback: string | null;
  test_results: {
    // This structure is from mockApi, Django backend might return differently
    passed: number;
    total: number;
    failed_test_case?: {
      input: string;
      expected: string;
      actual: string;
      is_hidden: boolean;
    };
  };
}

// Helper to make authenticated requests
const _fetch = async (url: string, options?: RequestInit) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Token ${token}` }),
    ...options?.headers,
  };

  console.log("Making API request to:", `${BACKEND_BASE_URL}${url}`);
  const response = await fetch(`${BACKEND_BASE_URL}${url}`, { ...options, headers });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { detail: `HTTP ${response.status}: ${response.statusText}` };
    }
    throw new Error(errorData.detail || JSON.stringify(errorData));
  }
  return response.json();
};

export const api = {
  // Get all problems
  getProblems: async (params?: { difficulty?: string; search?: string }): Promise<Problem[]> => {
    const query = new URLSearchParams();
    if (params?.difficulty && params.difficulty !== "all") {
      query.append("difficulty", params.difficulty);
    }
    if (params?.search) {
      query.append("search", params.search);
    }
    return _fetch(`/problems/?${query.toString()}`);
  },

  // Get single problem
  getProblem: async (id: number): Promise<Problem | null> => {
    return _fetch(`/problems/${id}/`);
  },

  // Submit code
  submitCode: async (problemId: number, code: string, language: string): Promise<Submission> => {
    const submissionData = {
      problem: problemId,
      code,
      language,
    };
    const submission = await _fetch("/submit/", {
      method: "POST",
      body: JSON.stringify(submissionData),
    });

    // The Django backend's CodeEvaluationService will handle Gemini feedback.
    // We just return the submission data as received from the backend.
    // The frontend will then fetch the updated submission to see the feedback.
    return submission;
  },

  // Get user submissions
  getSubmissions: async (): Promise<Submission[]> => {
    return _fetch("/submissions/");
  },

  // Get user stats
  getStats: async () => {
    return _fetch("/stats/");
  },

  getHint: async (problemId: number, language: string): Promise<string> => {
    const response = await _fetch("/get_hint/", {
      method: "POST",
      body: JSON.stringify({ problem_id: problemId, language }),
    });
    return response.hint;
  },

  // Explain code (still uses client-side GeminiService)
  explainCode: async (code: string, language: string): Promise<string> => {
    try {
      return await geminiService.getCodeExplanation(code, language);
    } catch (error) {
      console.error("Failed to explain code:", error);
      return `## Code Explanation (${language})

Your code has been received and appears to follow ${language} syntax conventions.

**General Structure**: The code implements a solution approach using standard programming constructs.

**Key Points**:
- Uses appropriate ${language} syntax
- Follows logical flow
- Implements the required functionality

*Note: For detailed AI-powered code analysis, please configure your Gemini API key in your environment variables.*`;
    }
  },
};

