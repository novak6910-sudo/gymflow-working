"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useXP } from "@/lib/context/xp-context"
import PageTitle from "@/app/components/PageTitle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dumbbell,
  Sparkles,
  Save,
  Trash2,
  Loader2,
  Lock,
  ChevronDown,
  ChevronUp,
  Target,
  BarChart2,
  Calendar,
  Zap,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Exercise {
  day: string
  name: string
  sets: number
  reps: string
  rest_seconds: number
  notes: string | null
}

interface GeneratedPlan {
  title: string
  goal: string
  difficulty: string
  duration_weeks: number
  days_per_week: number
  exercises: Exercise[]
  notes: string | null
}

const FREE_PLAN_LIMIT = 2

// ---- Preset options (no manual input) ----
const GOAL_OPTIONS = [
  { value: "muscle building", label: "Muscle Building", icon: "💪" },
  { value: "fat loss", label: "Fat Loss", icon: "🔥" },
  { value: "strength", label: "Strength", icon: "🏋️" },
  { value: "endurance", label: "Endurance", icon: "🏃" },
  { value: "general fitness", label: "General Fitness", icon: "⚡" },
  { value: "athletic performance", label: "Athletic", icon: "🏆" },
]

const DIFFICULTY_OPTIONS = [
  { value: "beginner", label: "Beginner", desc: "0–1 year" },
  { value: "intermediate", label: "Intermediate", desc: "1–3 years" },
  { value: "advanced", label: "Advanced", desc: "3+ years" },
]

const DAYS_OPTIONS = [
  { value: 2, label: "2 days" },
  { value: 3, label: "3 days" },
  { value: 4, label: "4 days" },
  { value: 5, label: "5 days" },
  { value: 6, label: "6 days" },
]

const EQUIPMENT_OPTIONS = [
  { value: "Full gym", label: "Full Gym", desc: "Barbells, machines, cables" },
  { value: "Dumbbells only", label: "Dumbbells", desc: "Dumbbells only" },
  { value: "Bodyweight only", label: "Bodyweight", desc: "No equipment" },
  { value: "Home gym with dumbbells and a barbell", label: "Home Gym", desc: "Dumbbells + barbell" },
  { value: "Resistance bands", label: "Bands", desc: "Resistance bands" },
]

const FOCUS_OPTIONS = [
  { value: "full body", label: "Full Body" },
  { value: "upper body", label: "Upper Body" },
  { value: "lower body", label: "Lower Body" },
  { value: "push pull legs", label: "Push / Pull / Legs" },
  { value: "chest and back", label: "Chest & Back" },
  { value: "arms and shoulders", label: "Arms & Shoulders" },
]

// Reusable preset selector
function PresetGroup<T extends string | number>({
  label,
  icon: Icon,
  options,
  value,
  onChange,
}: {
  label: string
  icon: React.ElementType
  options: { value: T; label: string; desc?: string; icon?: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "px-3 py-2 rounded-xl border text-sm font-medium transition-all text-left",
              value === opt.value
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/40 border-border text-foreground hover:bg-muted hover:border-muted-foreground/30"
            )}
          >
            {opt.icon && <span className="mr-1.5">{opt.icon}</span>}
            {opt.label}
            {opt.desc && (
              <span className={cn("block text-xs mt-0.5 font-normal", value === opt.value ? "text-primary-foreground/70" : "text-muted-foreground")}>
                {opt.desc}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function PlanGeneratorPage() {
  const { awardXP, refreshProfile, profile } = useXP()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedCount, setSavedCount] = useState<number | null>(null)
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null)
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set())

  // Form state — all preset-driven
  const [goal, setGoal] = useState("muscle building")
  const [difficulty, setDifficulty] = useState("intermediate")
  const [daysPerWeek, setDaysPerWeek] = useState(4)
  const [equipment, setEquipment] = useState("Full gym")
  const [focusArea, setFocusArea] = useState("full body")

  async function getSavedCount(): Promise<number> {
    if (savedCount !== null) return savedCount
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return 0
    const { count } = await supabase
      .from("workout_plans")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
    const n = count ?? 0
    setSavedCount(n)
    return n
  }

  async function handleGenerate() {
    setLoading(true)
    setGeneratedPlan(null)
    try {
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          difficulty,
          daysPerWeek,
          fitnessLevel: difficulty,
          equipment,
          focusAreas: focusArea,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Generation failed")
      setGeneratedPlan(data.plan)
      await awardXP("generate_plan")
      toast.success("+10 XP earned for generating a plan!")
      const days = Array.from(new Set(data.plan.exercises.map((e: Exercise) => e.day))) as string[]
      setExpandedDays(new Set(days))
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!generatedPlan) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Not authenticated")
      setSaving(false)
      return
    }

    const count = await getSavedCount()
    const isPremium = profile?.is_premium ?? false

    if (!isPremium && count >= FREE_PLAN_LIMIT) {
      toast.error(`Free limit of ${FREE_PLAN_LIMIT} saved plans reached. Upgrade to Premium for unlimited plans.`)
      setSaving(false)
      return
    }

    const { error } = await supabase.from("workout_plans").insert({
      user_id: user.id,
      title: generatedPlan.title,
      goal: generatedPlan.goal,
      difficulty: generatedPlan.difficulty,
      duration_weeks: generatedPlan.duration_weeks,
      days_per_week: generatedPlan.days_per_week,
      exercises: generatedPlan.exercises,
      notes: generatedPlan.notes,
    })

    if (error) {
      console.log("[v0] plan save error:", error.message, error.code)
      toast.error(`Failed to save plan: ${error.message}`)
    } else {
      setSavedCount((prev) => (prev ?? 0) + 1)
      await awardXP("save_plan")
      await refreshProfile()
      toast.success("+15 XP earned for saving a plan!")
    }
    setSaving(false)
  }

  const exercisesByDay = generatedPlan
    ? generatedPlan.exercises.reduce<Record<string, Exercise[]>>((acc, ex) => {
        if (!acc[ex.day]) acc[ex.day] = []
        acc[ex.day].push(ex)
        return acc
      }, {})
    : {}

  const isPremium = profile?.is_premium ?? false

  return (
    <div className="flex flex-col h-full">
      <PageTitle title="Plan Generator" subtitle="AI-powered workout plans tailored to you" />

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6 max-w-4xl mx-auto w-full">

        {/* Config Card */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Configure your plan
            </CardTitle>
            <p className="text-xs text-muted-foreground">Select your preferences — no typing needed.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <PresetGroup
              label="Primary Goal"
              icon={Target}
              options={GOAL_OPTIONS}
              value={goal}
              onChange={setGoal}
            />
            <PresetGroup
              label="Difficulty / Experience"
              icon={BarChart2}
              options={DIFFICULTY_OPTIONS}
              value={difficulty}
              onChange={setDifficulty}
            />
            <PresetGroup
              label="Days per Week"
              icon={Calendar}
              options={DAYS_OPTIONS}
              value={daysPerWeek}
              onChange={setDaysPerWeek}
            />
            <PresetGroup
              label="Available Equipment"
              icon={Dumbbell}
              options={EQUIPMENT_OPTIONS}
              value={equipment}
              onChange={setEquipment}
            />
            <PresetGroup
              label="Focus Area"
              icon={Zap}
              options={FOCUS_OPTIONS}
              value={focusArea}
              onChange={setFocusArea}
            />

            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full h-11 font-semibold gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating your plan...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Plan
                  <span className="text-xs opacity-70">(+10 XP)</span>
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Plan */}
        {generatedPlan && (
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg font-bold">{generatedPlan.title}</CardTitle>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <Badge variant="secondary" className="capitalize">{generatedPlan.goal}</Badge>
                    <Badge variant="outline" className="capitalize">{generatedPlan.difficulty}</Badge>
                    <Badge variant="outline">{generatedPlan.days_per_week}x / week</Badge>
                    <Badge variant="outline">{generatedPlan.duration_weeks} weeks</Badge>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!isPremium && (savedCount ?? 0) >= FREE_PLAN_LIMIT ? (
                    <Button variant="outline" size="sm" disabled className="gap-2">
                      <Lock className="w-3.5 h-3.5" />
                      Upgrade to save
                    </Button>
                  ) : (
                    <Button size="sm" onClick={handleSave} disabled={saving} className="gap-2">
                      {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save
                      <span className="text-xs opacity-70">(+15 XP)</span>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setGeneratedPlan(null)}
                    className="text-muted-foreground hover:text-destructive px-2"
                    aria-label="Discard plan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(exercisesByDay).map(([day, exercises]) => {
                const isOpen = expandedDays.has(day)
                return (
                  <div key={day} className="border border-border rounded-xl overflow-hidden">
                    <button
                      className="flex items-center justify-between w-full px-4 py-3 bg-muted/30 hover:bg-muted/60 transition-colors text-left"
                      onClick={() => {
                        setExpandedDays((prev) => {
                          const next = new Set(prev)
                          isOpen ? next.delete(day) : next.add(day)
                          return next
                        })
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Dumbbell className="w-4 h-4 text-primary" />
                        <span className="font-semibold text-sm text-foreground">{day}</span>
                        <Badge variant="outline" className="text-xs">{exercises.length} exercises</Badge>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="divide-y divide-border">
                        {exercises.map((ex, i) => (
                          <div key={i} className="px-4 py-3 flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground">{ex.name}</p>
                              {ex.notes && (
                                <p className="text-xs text-muted-foreground mt-0.5">{ex.notes}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0 text-xs text-muted-foreground">
                              <span className="bg-muted rounded-lg px-2 py-1 font-medium">{ex.sets} sets</span>
                              <span className="bg-muted rounded-lg px-2 py-1 font-medium">{ex.reps} reps</span>
                              <span className="bg-muted rounded-lg px-2 py-1">{ex.rest_seconds}s rest</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              {generatedPlan.notes && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <p className="text-xs font-semibold text-primary mb-1">Trainer Notes</p>
                  <p className="text-sm text-foreground/80">{generatedPlan.notes}</p>
                </div>
              )}

              {!isPremium && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-amber-600">{savedCount ?? 0} / {FREE_PLAN_LIMIT} free saves used</p>
                    <p className="text-xs text-muted-foreground">Upgrade to Premium for unlimited saved plans.</p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="border-amber-500/40 text-amber-600 hover:bg-amber-500/10 flex-shrink-0">
                    <a href="/settings">Upgrade</a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
