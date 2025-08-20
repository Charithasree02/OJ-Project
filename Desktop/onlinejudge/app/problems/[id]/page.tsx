"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  Play,
  Sparkles,
  Clock,
  MemoryStickIcon as Memory,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Lightbulb,
  Code,
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { api } from "@/services/api" // Changed from mockApi
import { CodeEditor } from "@/components/CodeEditor"

interface Problem {
  id: number
  name: string
  statement: string
  difficulty: "Easy" | "Medium" | "Hard"
  code: string
  sample_test_cases: Array<{
    id: number
    input: string
    output: string
    is_sample: boolean
  }>
}

interface Submission {
  id: number
  code: string
  language: string
  verdict: string
  execution_time: number | null
  memory_used: number | null
  submitted_at: string
  gemini_feedback: string | null
  problem: { id: number }
  test_results: {
    // This structure is from mockApi, Django backend might return differently
    passed: number
    total: number
    failed_test_case?: {
      input: string
      expected: string
      actual: string
      is_hidden: boolean
    }
  }
}

export default function ProblemDetailPage() {
  const [problem, setProblem] = useState<Problem | null>(null)
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("python")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [gettingHint, setGettingHint] = useState(false)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [activeTab, setActiveTab] = useState("problem")
  const { user, token } = useAuth()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (!user || !token) {
      router.push("/auth/login")
      return
    }
    fetchProblem()
    fetchSubmissions()
  }, [user, token, router, params.id])

  const fetchProblem = async () => {
    try {
      const data = await api.getProblem(Number.parseInt(params.id as string)) // Changed from mockApi
      setProblem(data)
    } catch (error) {
      console.error("Error fetching problem:", error)
      toast({
        title: "Error",
        description: "Failed to load problem. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async () => {
    try {
      const data = await api.getSubmissions() // Changed from mockApi
      const problemSubmissions = data.filter(
        (sub: Submission) => sub.problem.id === Number.parseInt(params.id as string),
      )
      setSubmissions(problemSubmissions)
    } catch (error) {
      console.error("Error fetching submissions:", error)
    }
  }

  const handleSubmit = async () => {
    console.log("Submitting solution...");
    console.log("Submitting state:", submitting);
    console.log("User token:", token);
    console.log("Problem ID:", params.id);

    if (!code.trim()) {
      toast({
        title: "Empty code",
        description: "Please write some code before submitting.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      const submission = await api.submitCode(Number.parseInt(params.id as string), code, language);

      toast({
        title: "Code submitted! 🚀",
        description: "Your solution is being evaluated by our AI judges.",
      });

      setActiveTab("submissions");
      // Fetch submissions again after a short delay to allow backend evaluation to complete
      setTimeout(() => {
        fetchSubmissions();
      }, 3000); // Give Django some time to evaluate and save feedback

      // Show initial verdict notification
      toast({
        title: `Submission Status: ${submission.verdict}`,
        description: `Your code is being processed. Check the submissions tab for details.`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error submitting code:", error);
      toast({
        title: "Submission failed",
        description: "There was an error submitting your code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGetHint = async () => {
    if (!problem) return

    setGettingHint(true)

    try {
      const hint = await api.getHint(problem.id, language) // Changed from mockApi

      toast({
        title: "💡 AI Hint",
        description: hint.length > 150 ? hint.substring(0, 150) + "..." : hint,
        duration: 8000,
      })

      // You could also show the full hint in a modal or expand the toast
      console.log("Full hint:", hint)
    } catch (error) {
      console.error("Error getting hint:", error)
      toast({
        title: "Hint unavailable",
        description: "Unable to get hint at this time. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setGettingHint(false)
    }
  }

  const getDifficultyClass = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "difficulty-easy"
      case "Medium":
        return "difficulty-medium"
      case "Hard":
        return "difficulty-hard"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case "Accepted":
        return "text-green-400"
      case "Wrong Answer":
      case "Wrong Answer (Hidden Test Case)":
        return "text-red-400"
      case "Time Limit Exceeded":
        return "text-yellow-400"
      case "Runtime Error":
        return "text-orange-400"
      case "Pending":
        return "text-blue-400"
      default:
        return "text-gray-400"
    }
  }

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case "Accepted":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "Wrong Answer":
      case "Wrong Answer (Hidden Test Case)":
        return <XCircle className="h-4 w-4 text-red-400" />
      case "Time Limit Exceeded":
        return <Clock className="h-4 w-4 text-yellow-400" />
      case "Runtime Error":
        return <XCircle className="h-4 w-4 text-orange-400" />
      default:
        return <Clock className="h-4 w-4 text-blue-400" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <Code className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Problem Not Found</h3>
            <p className="text-gray-300 mb-4">The requested problem could not be found.</p>
            <Link href="/problems">
              <Button className="btn-primary">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Problems
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="glass border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/problems">
                <Button
                  variant="outline"
                  size="sm"
                  className="glass border-white/20 text-white hover:bg-white/10 glow-hover bg-transparent"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-white">{problem.name}</h1>
                  <Badge className={`${getDifficultyClass(problem.difficulty)} px-3 py-1`}>{problem.difficulty}</Badge>
                </div>
                <p className="text-gray-300 flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  {problem.code}
                </p>
              </div>
            </div>
            <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center glow">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Problem Description */}
          <div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 glass border-white/20">
                <TabsTrigger value="problem" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                  Problem
                </TabsTrigger>
                <TabsTrigger
                  value="submissions"
                  className="data-[state=active]:bg-blue-500 data-[state=active]:text-white"
                >
                  Submissions ({submissions.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="problem" className="mt-4">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="text-white">Problem Statement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-invert max-w-none">
                      <pre className="whitespace-pre-wrap text-gray-300 font-sans leading-relaxed">
                        {problem.statement}
                      </pre>
                    </div>

                    {problem.sample_test_cases.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                          <Code className="h-5 w-5" />
                          Sample Test Cases
                        </h4>
                        {problem.sample_test_cases.map((testCase, index) => (
                          <div key={testCase.id} className="mb-4 p-4 glass rounded-lg border border-white/10">
                            <h5 className="text-white font-medium mb-2">Example {index + 1}</h5>
                            <div className="grid gap-2">
                              <div>
                                <span className="text-blue-400 text-sm font-medium">Input:</span>
                                <pre className="text-gray-300 bg-black/20 p-2 rounded mt-1 text-sm border border-white/10">
                                  {testCase.input}
                                </pre>
                              </div>
                              <div>
                                <span className="text-green-400 text-sm font-medium">Output:</span>
                                <pre className="text-gray-300 bg-black/20 p-2 rounded mt-1 text-sm border border-white/10">
                                  {testCase.output}
                                </pre>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="submissions" className="mt-4">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="text-white">Your Submissions</CardTitle>
                    <CardDescription className="text-gray-300">
                      Track your progress and view AI feedback
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {submissions.length === 0 ? (
                      <div className="text-center py-8">
                        <Code className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-300 mb-4">No submissions yet. Submit your first solution!</p>
                        <Button onClick={() => setActiveTab("problem")} className="btn-primary">
                          View Problem
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {submissions.map((submission) => (
                          <div key={submission.id} className="p-4 glass rounded-lg border border-white/10">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {getVerdictIcon(submission.verdict)}
                                <span className={`font-medium ${getVerdictColor(submission.verdict)}`}>
                                  {submission.verdict}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-400">
                                {submission.execution_time && (
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {submission.execution_time.toFixed(2)}s
                                  </div>
                                )}
                                {submission.memory_used && (
                                  <div className="flex items-center gap-1">
                                    <Memory className="h-3 w-3" />
                                    {submission.memory_used}KB
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Test Results - Note: Django backend might not return `test_results` directly in this format */}
                            {/* You might need to fetch submission details or adjust Django serializer to include this */}
                            {submission.test_results && (
                              <div className="mb-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="text-gray-300">
                                    Test Cases: {submission.test_results.passed}/{submission.test_results.total} passed
                                  </span>
                                  {submission.test_results.failed_test_case && (
                                    <Badge variant="outline" className="text-xs border-red-400/30 text-red-400">
                                      {submission.test_results.failed_test_case.is_hidden
                                        ? "Failed Hidden Test"
                                        : "Failed Sample Test"}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Failed Test Case Details */}
                            {submission.test_results?.failed_test_case && (
                              <div className="mb-3 p-3 bg-red-500/10 border border-red-400/30 rounded">
                                <div className="flex items-center gap-2 mb-2">
                                  <AlertTriangle className="h-4 w-4 text-red-400" />
                                  <span className="text-red-400 font-medium text-sm">
                                    Failed Test Case{" "}
                                    {submission.test_results.failed_test_case.is_hidden ? "(Hidden)" : "(Sample)"}
                                  </span>
                                </div>
                                {!submission.test_results.failed_test_case.is_hidden && (
                                  <div className="text-xs space-y-1">
                                    <div>
                                      <span className="font-medium text-red-400">Input:</span>
                                      <code className="ml-2 text-red-300">
                                        {submission.test_results.failed_test_case.input}
                                      </code>
                                    </div>
                                    <div>
                                      <span className="font-medium text-red-400">Expected:</span>
                                      <code className="ml-2 text-red-300">
                                        {submission.test_results.failed_test_case.expected}
                                      </code>
                                    </div>
                                    <div>
                                      <span className="font-medium text-red-400">Your Output:</span>
                                      <code className="ml-2 text-red-300">
                                        {submission.test_results.failed_test_case.actual}
                                      </code>
                                    </div>
                                  </div>
                                )}
                                {submission.test_results.failed_test_case.is_hidden && (
                                  <p className="text-xs text-red-300">
                                    Your solution failed on a hidden test case. Check edge cases and boundary
                                    conditions.
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="text-sm text-gray-400 mb-2">
                              {submission.language} • {new Date(submission.submitted_at).toLocaleString()}
                            </div>

                            {submission.gemini_feedback && (
                              <div className="mt-3 p-3 bg-blue-500/10 border border-blue-400/30 rounded">
                                <h6 className="text-blue-400 font-medium mb-2 flex items-center gap-2">
                                  <Sparkles className="h-4 w-4" />
                                  AI Feedback
                                </h6>
                                <p className="text-blue-300 text-sm whitespace-pre-wrap leading-relaxed">
                                  {submission.gemini_feedback}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Panel - Code Editor */}
          <div>
            <CodeEditor
              value={code}
              onChange={setCode}
              language={language}
              onLanguageChange={setLanguage}
              placeholder={`Write your ${language} solution here...`}
            />
            <div className="mt-4 flex justify-end gap-3">
              <Button
                onClick={handleGetHint}
                disabled={gettingHint}
                variant="outline"
                className="glass border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 glow-hover bg-transparent"
              >
                {gettingHint ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-400 mr-2"></div>
                    Getting Hint...
                  </>
                ) : (
                  <>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    Get AI Hint
                  </>
                )}
              </Button>
              <Button onClick={handleSubmit} disabled={submitting} className="btn-primary glow-hover sparkle">
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Evaluating...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Submit Solution
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
