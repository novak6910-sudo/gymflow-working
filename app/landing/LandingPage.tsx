"use client"

import Link from "next/link"
import { useState } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Dumbbell,
  Zap,
  BarChart2,
  Brain,
  Timer,
  PencilLine,
  Crown,
  Check,
  ArrowRight,
  Menu,
  X,
  Loader2,
} from "lucide-react"

const Checkout = dynamic(() => import("@/app/components/Checkout"), {
  loading: () => (
    <div className="flex items-center justify-center py-10">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  ),
  ssr: false,
})

const features = [
  {
    icon: Brain,
    title: "AI Workout Plans",
    description:
      "Generate personalized training programs powered by GPT. Tailored to your goal, fitness level, and available equipment.",
  },
  {
    icon: PencilLine,
    title: "Editable Workouts",
    description:
      "Every AI-generated plan is fully editable. Swap exercises, adjust sets and reps, and make it truly yours.",
  },
  {
    icon: Timer,
    title: "Built-in Timers",
    description:
      "Rest timers and workout duration tracking built right into each session. Stay focused, stay on pace.",
  },
  {
    icon: BarChart2,
    title: "Progress Tracking",
    description:
      "Track calories, macros, water intake, and XP level over time. See your improvement at a glance.",
  },
]

const freeFeatures = [
  "2 saved workout plans",
  "Nutrition logging",
  "Water tracking",
  "XP & level system",
  "Dashboard overview",
]

const premiumFeatures = [
  "Unlimited saved plans",
  "Advanced analytics",
  "Bonus XP multipliers",
  "Export plans as PDF",
  "Cloud sync across devices",
  "Achievement badges",
]

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-foreground font-sans">
      {/* NAV */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-5 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Dumbbell className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-foreground tracking-tight">Flow Gym</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
            <Link href="/auth/login">
              <Button variant="ghost" size="sm" className="text-sm font-medium">
                Sign in
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-semibold">
                Get Started
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </nav>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-white px-5 py-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-muted-foreground hover:text-foreground">Features</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-muted-foreground hover:text-foreground">Pricing</a>
            <div className="flex flex-col gap-2 pt-2">
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">Sign in</Button>
              </Link>
              <Link href="/auth/sign-up" onClick={() => setMobileMenuOpen(false)}>
                <Button size="sm" className="w-full bg-primary hover:bg-primary/90 text-white">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-5 pt-20 pb-24 text-center">
        <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 text-sm px-3 py-1">
          <Zap className="w-3.5 h-3.5 mr-1.5" />
          AI-Powered Training
        </Badge>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground text-balance leading-[1.05] mb-6">
          Train Smarter.<br />Get Stronger.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10 text-balance">
          Flow Gym uses AI to build personalized workout plans around your goals, equipment, and schedule. Track nutrition, earn XP, and level up your fitness.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/auth/login">
            <Button size="lg" className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-semibold text-base">
              Generate My Plan
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <a href="#features">
            <Button size="lg" variant="outline" className="h-12 px-8 font-semibold text-base border-border text-foreground hover:bg-secondary">
              View Demo
            </Button>
          </a>
        </div>

        {/* Social proof strip */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
          {["No credit card required", "Free plan available", "Cancel anytime"].map((item) => (
            <div key={item} className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-accent" />
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-secondary/40 py-20">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3 text-balance">
              Everything you need to crush your goals
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A complete fitness toolkit — from AI plan generation to daily nutrition tracking.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {features.map((f) => (
              <Card key={f.title} className="border-border bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center flex-shrink-0">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20">
        <div className="max-w-4xl mx-auto px-5">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3 text-balance">
              Simple, honest pricing
            </h2>
            <p className="text-muted-foreground text-lg">
              Start free. Upgrade when you're ready to go all-in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Free */}
            <Card className="border-border bg-white">
              <CardContent className="p-7">
                <div className="mb-6">
                  <p className="font-semibold text-muted-foreground text-sm uppercase tracking-wide mb-2">Free</p>
                  <div className="flex items-end gap-1 mb-3">
                    <span className="text-4xl font-extrabold text-foreground">€0</span>
                    <span className="text-muted-foreground mb-1">/month</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Perfect to get started and explore.</p>
                </div>
                <ul className="space-y-3 mb-7">
                  {freeFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-accent flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/sign-up">
                  <Button variant="outline" className="w-full h-11 font-semibold border-border">
                    Get started free
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Premium */}
            <Card className="border-primary/30 bg-primary/5 relative overflow-hidden shadow-md">
              <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
              <CardContent className="p-7">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-semibold text-primary text-sm uppercase tracking-wide">Premium</p>
                    <Badge className="bg-amber-500/15 text-amber-600 border-amber-400/25 text-xs gap-1">
                      <Crown className="w-3 h-3" /> Most popular
                    </Badge>
                  </div>
                  <div className="flex items-end gap-1 mb-3">
                    <span className="text-4xl font-extrabold text-foreground">€2.99</span>
                    <span className="text-muted-foreground mb-1">/month</span>
                  </div>
                  <p className="text-sm text-muted-foreground">For athletes who are serious about progress.</p>
                </div>
                <ul className="space-y-3 mb-7">
                  {[...freeFeatures, ...premiumFeatures].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full h-11 font-semibold bg-primary hover:bg-primary/90 text-white gap-2"
                  onClick={() => setCheckoutOpen(true)}
                >
                  <Crown className="w-4 h-4" />
                  Subscribe — €2.99/month
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-balance">
            Ready to start your journey?
          </h2>
          <p className="text-white/75 text-lg mb-8">
            Join Flow Gym today. Free forever, with premium when you need more.
          </p>
          <Link href="/auth/sign-up">
            <Button size="lg" className="h-12 px-10 bg-white text-primary hover:bg-white/90 font-bold text-base">
              Create Free Account
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-white py-8">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Dumbbell className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-foreground">Flow Gym</span>
          </div>
          <p>© {new Date().getFullYear()} Flow Gym. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/auth/login" className="hover:text-foreground transition-colors">Login</Link>
            <Link href="/auth/sign-up" className="hover:text-foreground transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>

      {/* STRIPE CHECKOUT MODAL */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-0">
            <DialogTitle className="flex items-center gap-2 text-base font-semibold">
              <Crown className="w-4 h-4 text-amber-500" />
              Flow Gym Premium — €2.99/month
            </DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-6 pt-4">
            <Checkout productId="flow-gym-premium" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
