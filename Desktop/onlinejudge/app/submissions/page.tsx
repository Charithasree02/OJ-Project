"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle, XCircle, Clock, MemoryStickIcon as Memory, Sparkles, Code } from "lucide-react"
import Link from "next/link"
import { api } from "@/services/api" // Changed from mockApi

interface Submission {
  id: number
  problem: {
    id: number
    name: string
    difficulty: string
  }
  code: string
  language: string
  verdict: string
  execution_time: number | null
  memory_used: number | null
  submitted_at: string
  gemini_feedback: string | null
}

interface UserStats {
  total_submissions: number
  accepted_submissions: number
  acceptance_rate: number
  problems_solved: number
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)
  const { user, token } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || !token) {
      router.push("/auth/login")
      return
    }
    fetchSubmissions()
    fetchStats()
  }, [user, token, router])

  const fetchSubmissions = async () => {
    try {
      const data = await api.getSubmissions() // Changed from mockApi
      setSubmissions(data)
    } catch (error) {
      console.error("Error fetching submissions:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const data = await api.getStats() // Changed from mockApi
      setStats(data)
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case "Accepted":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "Wrong Answer":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "Time Limit Exceeded":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "Runtime Error":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30"
      case "Pending":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case "Accepted":
        return <CheckCircle className="h-4 w-4" />
      case "Wrong Answer":
        return <XCircle className="h-4 w-4" />
      case "Time Limit Exceeded":
        return <Clock className="h-4 w-4" />
      case "Runtime Error":
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "Medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "Hard":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-b border-purple-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/problems">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 bg-transparent"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Problems
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">My Submissions</h1>
                <p className="text-gray-300">Track your coding journey</p>
              </div>
            </div>
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Submissions</p>
                    <p className="text-2xl font-bold text-white">{stats.total_submissions}</p>
                  </div>
                  <Code className="h-8 w-8 text-purple-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/30 to-blue-900/30 border-green-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Accepted</p>
                    <p className="text-2xl font-bold text-white">{stats.accepted_submissions}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-900/30 to-indigo-900/30 border-blue-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Acceptance Rate</p>
                    <p className="text-2xl font-bold text-white">{stats.acceptance_rate.toFixed(1)}%</p>
                  </div>
                  <div className="text-blue-400 text-2xl font-bold">%</div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border-yellow-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Problems Solved</p>
                    <p className="text-2xl font-bold text-white">{stats.problems_solved}</p>
                  </div>
                  <Sparkles className="h-8 w-8 text-yellow-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Submissions List */}
        <Card className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white">Recent Submissions</CardTitle>
            <CardDescription className="text-gray-300">Your latest coding attempts with AI feedback</CardDescription>
          </CardHeader>
          <CardContent>
            {submissions.length === 0 ? (
              <div className="text-center py-12">
                <Code className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Submissions Yet</h3>
                <p className="text-gray-300 mb-4">Start solving problems to see your submissions here.</p>
                <Link href="/problems">
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600">Explore Problems</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((submission) => (
                  <div key={submission.id} className="p-6 bg-gray-800/30 rounded-lg border border-gray-700/50">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Link href={`/problems/${submission.problem.id}`}>
                            <h3 className="text-lg font-semibold text-white hover:text-purple-400 transition-colors">
                              {submission.problem.name}
                            </h3>
                          </Link>
                          <Badge className={getDifficultyColor(submission.problem.difficulty)}>
                            {submission.problem.difficulty}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span>{submission.language}</span>
                          <span>{new Date(submission.submitted_at).toLocaleString()}</span>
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
                      <Badge className={getVerdictColor(submission.verdict)}>
                        <div className="flex items-center gap-1">
                          {getVerdictIcon(submission.verdict)}
                          {submission.verdict}
                        </div>
                      </Badge>
                    </div>

                    {submission.gemini_feedback && (
                      <div className="mt-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                        <h4 className="text-blue-400 font-medium mb-2 flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          AI Feedback
                        </h4>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">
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
      </div>
    </div>
  )
}
