"use client"

import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Code, Sparkles, Trophy, Users, Zap, Shield, Brain } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/problems")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0 animated-gradient opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="float mb-8">
              <div className="w-24 h-24 mx-auto gradient-primary rounded-full flex items-center justify-center glow mb-6">
                <Code className="h-12 w-12 text-white" />
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="neon-text">CodeArena</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Master algorithms, compete with elite programmers, and get AI-powered insights to accelerate your coding
              journey
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
              <Link href="/auth/login">
                <Button size="lg" className="btn-primary px-8 py-4 text-lg font-semibold glow-hover sparkle">
                  <Zap className="mr-2 h-6 w-6" />
                  Enter Arena
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="glass border-2 border-white/20 text-white hover:bg-white/10 px-8 py-4 text-lg font-semibold glow-hover bg-transparent"
                >
                  <Shield className="mr-2 h-6 w-6" />
                  Join Elite
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="glass-card rounded-xl p-6 glow-hover">
                <div className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">10K+</div>
                <div className="text-gray-300">Active Coders</div>
              </div>
              <div className="glass-card rounded-xl p-6 glow-hover">
                <div className="text-3xl font-bold gradient-secondary bg-clip-text text-transparent">500+</div>
                <div className="text-gray-300">Challenges</div>
              </div>
              <div className="glass-card rounded-xl p-6 glow-hover">
                <div className="text-3xl font-bold gradient-success bg-clip-text text-transparent">1M+</div>
                <div className="text-gray-300">Solutions</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Elite Features</h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Experience the most advanced coding platform with cutting-edge AI technology
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-primary rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">AI Code Analysis</CardTitle>
                <CardDescription className="text-gray-300">
                  Get intelligent feedback, optimization suggestions, and personalized learning paths
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-secondary rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Code className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">Advanced Editor</CardTitle>
                <CardDescription className="text-gray-300">
                  Professional IDE with syntax highlighting, auto-completion, and multi-language support
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-success rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">Elite Competitions</CardTitle>
                <CardDescription className="text-gray-300">
                  Compete in real-time contests and climb the global leaderboard
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-warning rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">Secure Testing</CardTitle>
                <CardDescription className="text-gray-300">
                  Advanced test case validation with hidden edge cases and security measures
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-danger rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">Community</CardTitle>
                <CardDescription className="text-gray-300">
                  Connect with elite programmers, share solutions, and learn together
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="glass-card glow-hover group">
              <CardHeader>
                <div className="w-16 h-16 gradient-primary rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white text-xl">Smart Hints</CardTitle>
                <CardDescription className="text-gray-300">
                  AI-powered hints that guide you without giving away the solution
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="glass-card pulse-glow">
            <CardContent className="p-12">
              <div className="w-20 h-20 mx-auto gradient-primary rounded-full flex items-center justify-center mb-8">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Dominate?</h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join the elite community of programmers and take your coding skills to the next level
              </p>
              <Link href="/auth/register">
                <Button size="lg" className="btn-primary px-12 py-4 text-xl font-bold glow-hover sparkle">
                  <Trophy className="mr-3 h-6 w-6" />
                  Start Dominating
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
