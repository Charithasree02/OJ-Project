"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Code, Sparkles, LogOut, Trophy, Target, Zap } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api } from "@/services/api" // Changed from mockApi

interface Problem {
  id: number
  name: string
  statement: string
  difficulty: "Easy" | "Medium" | "Hard"
  code: string
  created_at: string
}

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const { user, token, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || !token) {
      router.push("/auth/login")
      return
    }
    fetchProblems()
  }, [user, token, router])

  useEffect(() => {
    if (user && token) {
      fetchProblems()
    }
  }, [user, token, router, searchTerm, difficultyFilter])

  const fetchProblems = async () => {
    try {
      const data = await api.getProblems({
        // Changed from mockApi
        difficulty: difficultyFilter === "all" ? undefined : difficultyFilter,
        search: searchTerm,
      })
      setProblems(data)
    } catch (error) {
      console.error("Error fetching problems:", error)
    } finally {
      setLoading(false)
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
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
              <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center glow">
                <Code className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CodeArena</h1>
                <p className="text-gray-300">
                  Welcome back, <span className="text-blue-400 font-semibold">{user?.username}</span>!
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/submissions">
                <Button
                  variant="outline"
                  className="glass border-white/20 text-white hover:bg-white/10 glow-hover bg-transparent"
                >
                  <Trophy className="mr-2 h-4 w-4" />
                  My Progress
                </Button>
              </Link>
              <Button
                onClick={logout}
                variant="outline"
                className="glass border-red-400/30 text-red-300 hover:bg-red-500/10 glow-hover bg-transparent"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-8">
          <Card className="glass-card glow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      placeholder="Search challenges..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 glass border-white/20 text-white placeholder-gray-400 focus:ring-blue-500/50"
                    />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                    <SelectTrigger className="glass border-white/20 text-white">
                      <SelectValue placeholder="Difficulty" />
                    </SelectTrigger>
                    <SelectContent className="glass border-white/20">
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Problems Grid */}
        <div className="grid gap-6">
          {problems.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="p-12 text-center">
                <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Challenges Found</h3>
                <p className="text-gray-300">
                  Try adjusting your search criteria or check back later for new challenges.
                </p>
              </CardContent>
            </Card>
          ) : (
            problems.map((problem) => (
              <Card key={problem.id} className="glass-card glow-hover group cursor-pointer transition-all duration-300">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl text-white group-hover:text-blue-400 transition-colors">
                          {problem.name}
                        </CardTitle>
                        <Badge className={`${getDifficultyClass(problem.difficulty)} px-3 py-1`}>
                          {problem.difficulty}
                        </Badge>
                      </div>
                      <CardDescription className="text-gray-300 flex items-center gap-2">
                        <Code className="h-4 w-4" />
                        {problem.code}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300 mb-4 line-clamp-3 leading-relaxed">
                    {problem.statement.substring(0, 200)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      {new Date(problem.created_at).toLocaleDateString()}
                    </span>
                    <Link href={`/problems/${problem.id}`}>
                      <Button className="btn-primary glow-hover sparkle">
                        <Zap className="mr-2 h-4 w-4" />
                        Solve Challenge
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
