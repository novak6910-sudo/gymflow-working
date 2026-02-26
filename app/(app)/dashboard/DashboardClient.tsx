"use client"

import Link from "next/link"
import { useXP } from "@/lib/context/xp-context"
import PageTitle from "@/app/components/PageTitle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Flame,
  Droplets,
  BookOpen,
  Zap,
  Dumbbell,
  ArrowRight,
  Trophy,
  Apple,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface RecentPlan {
  id: string
  title: string
  created_at: string
  goal: string | null
  difficulty: string | null
}

interface Props {
  todayCalories: number
  todayProtein: number
  todayWaterMl: number
  savedPlansCount: number
  recentPlans: RecentPlan[]
}

const CALORIE_GOAL = 2000
const WATER_GOAL_ML = 2500

export default function DashboardClient({
  todayCalories,
  todayProtein,
  todayWaterMl,
  savedPlansCount,
  recentPlans,
}: Props) {
  const { profile, level, xpProgress, xpToNextLevel, totalXP } = useXP()
  const displayName = profile?.full_name?.split(" ")[0] ?? "Athlete"

  const calorieProgress = Math.min((todayCalories / CALORIE_GOAL) * 100, 100)
  const waterProgress = Math.min((todayWaterMl / WATER_GOAL_ML) * 100, 100)
  const waterLiters = (todayWaterMl / 1000).toFixed(1)

  const stats = [
    {
      icon: Flame,
      label: "Calories today",
      value: todayCalories.toLocaleString(),
      unit: `/ ${CALORIE_GOAL} kcal`,
      progress: calorieProgress,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
    {
      icon: Droplets,
      label: "Water intake",
      value: waterLiters,
      unit: `/ 2.5 L`,
      progress: waterProgress,
      color: "text-sky-400",
      bg: "bg-sky-400/10",
    },
    {
      icon: BookOpen,
      label: "Saved plans",
      value: savedPlansCount.toString(),
      unit: profile?.is_premium ? "unlimited" : "/ 2 free",
      progress: profile?.is_premium ? 100 : Math.min((savedPlansCount / 2) * 100, 100),
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Apple,
      label: "Protein today",
      value: `${todayProtein}g`,
      unit: "consumed",
      progress: Math.min((todayProtein / 120) * 100, 100),
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
    },
  ]

  return (
    <div className="flex flex-col h-full">
      <PageTitle
        title={`Good day, ${displayName}`}
        subtitle="Here's your fitness overview"
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {/* XP Level Banner */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Level {level}</p>
                  <p className="text-xs text-muted-foreground">{totalXP} total XP earned</p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-accent/15 text-accent border-accent/25 font-semibold">
                <Zap className="w-3 h-3 mr-1" />
                {xpToNextLevel} XP to lvl {level + 1}
              </Badge>
            </div>
            <Progress value={xpProgress} className="h-2" />
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-border">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-lg font-bold text-foreground leading-tight">
                      {stat.value}{" "}
                      <span className="text-xs font-normal text-muted-foreground">{stat.unit}</span>
                    </p>
                  </div>
                </div>
                <Progress value={stat.progress} className="h-1.5" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button asChild className="h-12 gap-2 font-medium">
            <Link href="/plan-generator">
              <Dumbbell className="w-4 h-4" />
              Generate Plan
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 gap-2 font-medium">
            <Link href="/nutrition">
              <Apple className="w-4 h-4" />
              Log Nutrition
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 gap-2 font-medium">
            <Link href="/history">
              <BookOpen className="w-4 h-4" />
              View History
            </Link>
          </Button>
        </div>

        {/* Recent Plans */}
        <Card className="border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">Recent Workout Plans</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-primary gap-1 -mr-2">
              <Link href="/history">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentPlans.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-muted mx-auto flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No plans yet.</p>
                <Button asChild size="sm">
                  <Link href="/plan-generator">Generate your first plan</Link>
                </Button>
              </div>
            ) : (
              recentPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Dumbbell className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{plan.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {plan.goal ?? "General"} ·{" "}
                        {formatDistanceToNow(new Date(plan.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  {plan.difficulty && (
                    <Badge variant="outline" className="text-xs capitalize">
                      {plan.difficulty}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
