"use client";
import { Button } from "@/components/ui/button";
import { UserButton, useUser } from "@stackframe/stack";
import { Brain, Mic, BookOpen, Languages, Heart, Sparkles, ArrowRight, CheckCircle2, Zap, Users, Globe } from "lucide-react";
import Link from "next/link";
import { BlurFade } from "@/components/ui/blur-fade";

export default function Home() {
  const user = useUser();

  const features = [
    { icon: BookOpen, title: "Smart Lectures", desc: "AI-powered personalized lectures on any topic" },
    { icon: Mic, title: "Mock Interviews", desc: "Practice interviews with real-time AI feedback" },
    { icon: Languages, title: "Language Skills", desc: "Improve your language proficiency naturally" },
    { icon: Heart, title: "Meditation", desc: "Guided meditation sessions for mindfulness" },
  ];

  const benefits = [
    "Real-time voice conversations with AI",
    "Personalized learning paths",
    "Instant feedback and notes",
    "Track your progress over time",
    "Available 24/7, anywhere",
    "Multiple learning modes",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-purple-600" />
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Brane Storm
            </span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <UserButton />
              </>
            ) : (
              <>
                <Link href="/handler/sign-in">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/handler/sign-up">
                  <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <BlurFade delay={0.1}>
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                AI-Powered Learning Platform
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-purple-900 to-pink-900 bg-clip-text text-transparent leading-tight">
                Learn Smarter with
                <br />
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text">
                  Voice AI Coaching
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Experience personalized learning through natural voice conversations. 
                Master interviews, languages, and new topics with your AI companion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href={user ? "/dashboard" : "/handler/sign-up"}>
                  <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg px-8 py-6">
                    Start Learning Free <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  Watch Demo
                </Button>
              </div>
            </div>
          </BlurFade>

          {/* Stats */}
          <BlurFade delay={0.3}>
            <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-16">
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600">10K+</div>
                <div className="text-gray-600">Active Learners</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-pink-600">50K+</div>
                <div className="text-gray-600">Sessions Completed</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600">4.9★</div>
                <div className="text-gray-600">User Rating</div>
              </div>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <BlurFade delay={0.1}>
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Powerful Learning Modes</h2>
              <p className="text-xl text-gray-600">Choose how you want to learn and grow</p>
            </div>
          </BlurFade>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <BlurFade key={feature.title} delay={0.1 + index * 0.1}>
                <div className="group p-8 rounded-3xl bg-gradient-to-br from-gray-50 to-purple-50 hover:from-purple-100 hover:to-pink-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.desc}</p>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <BlurFade delay={0.1}>
              <div>
                <h2 className="text-4xl font-bold mb-6">Why Choose Brane Storm?</h2>
                <p className="text-xl text-gray-600 mb-8">
                  Our AI understands you. It adapts to your learning style, 
                  pace, and goals to provide the most effective learning experience.
                </p>
                <div className="grid gap-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                      <span className="text-lg">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </BlurFade>

            <BlurFade delay={0.2}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-3xl blur-3xl opacity-20"></div>
                <div className="relative bg-white rounded-3xl p-8 shadow-2xl">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold">AI Coaching Session</div>
                      <div className="text-sm text-gray-500">Real-time conversation</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-purple-100 rounded-2xl rounded-tl-none p-4 max-w-xs">
                      <p className="text-sm">Hello! I'm ready to help you practice for your interview. What role are you preparing for?</p>
                    </div>
                    <div className="bg-gray-100 rounded-2xl rounded-tr-none p-4 max-w-xs ml-auto">
                      <p className="text-sm">I'm preparing for a software engineer position at a tech company.</p>
                    </div>
                    <div className="bg-purple-100 rounded-2xl rounded-tl-none p-4 max-w-xs">
                      <p className="text-sm">Great choice! Let's start with some behavioral questions...</p>
                    </div>
                  </div>
                </div>
              </div>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <BlurFade delay={0.1}>
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-center text-white">
            <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Learning?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of learners already using Brane Storm to achieve their goals.
            </p>
            <Link href={user ? "/dashboard" : "/handler/sign-up"}>
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-8 py-6">
                Get Started for Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </BlurFade>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Brain className="w-8 h-8 text-purple-400" />
              <span className="text-2xl font-bold">Brane Storm</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400">
              <a href="#" className="hover:text-white transition">Privacy</a>
              <a href="#" className="hover:text-white transition">Terms</a>
              <a href="#" className="hover:text-white transition">Contact</a>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2024 Brane Storm. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

