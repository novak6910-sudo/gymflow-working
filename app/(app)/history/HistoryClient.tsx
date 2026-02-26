"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import PageTitle from "@/app/components/PageTitle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dumbbell, Trash2, ChevronDown, ChevronUp, Apple, Calendar } from "lucide-react"
import { formatDistanceToNow, format } from "date-fns"
import { toast } from "sonner"

interface Exercise {
  day: string
  name: string
  sets: number
  reps: string
  rest_seconds: number
  notes: string | null
}

interface Plan {
  id: string
  title: string
  goal: string | null
  difficulty: string | null
  duration_weeks: number | null
  days_per_week: number | null
  created_at: string
  exercises: Exercise[]
}

interface NutritionEntry {
  id: string
  food_name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  serving_size: string | null
  log_date: string
}

interface Props {
  plans: Plan[]
  nutritionLogs: NutritionEntry[]
}

export default function HistoryClient({ plans: initialPlans, nutritionLogs: initialLogs }: Props) {
  const supabase = createClient()
  const [plans, setPlans] = useState(initialPlans)
  const [nutritionLogs, setNutritionLogs] = useState(initialLogs)
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null)

  async function deletePlan(id: string) {
    await supabase.from("workout_plans").delete().eq("id", id)
    setPlans((prev) => prev.filter((p) => p.id !== id))
    toast.success("Plan deleted")
  }

  async function deleteNutritionEntry(id: string) {
    await supabase.from("nutrition_logs").delete().eq("id", id)
    setNutritionLogs((prev) => prev.filter((l) => l.id !== id))
    toast.success("Entry removed")
  }

  // Group nutrition by date
  const nutritionByDate = nutritionLogs.reduce<Record<string, NutritionEntry[]>>((acc, entry) => {
    if (!acc[entry.log_date]) acc[entry.log_date] = []
    acc[entry.log_date].push(entry)
    return acc
  }, {})

  return (
    <div className="flex flex-col h-full">
      <PageTitle title="History" subtitle="Your saved plans and nutrition logs" />

      <div className="flex-1 overflow-y-auto px-6 py-6 max-w-4xl mx-auto w-full">
        <Tabs defaultValue="plans">
          <TabsList className="mb-6">
            <TabsTrigger value="plans" className="gap-2">
              <Dumbbell className="w-4 h-4" />
              Workout Plans ({plans.length})
            </TabsTrigger>
            <TabsTrigger value="nutrition" className="gap-2">
              <Apple className="w-4 h-4" />
              Nutrition Logs
            </TabsTrigger>
          </TabsList>

          {/* Plans Tab */}
          <TabsContent value="plans" className="space-y-3">
            {plans.length === 0 ? (
              <Card className="border-border">
                <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
                  <Dumbbell className="w-12 h-12 text-muted-foreground opacity-30" />
                  <p className="text-sm text-muted-foreground">No saved plans yet.</p>
                  <Button asChild size="sm">
                    <a href="/plan-generator">Generate your first plan</a>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              plans.map((plan) => {
                const isExpanded = expandedPlanId === plan.id
                const exercisesByDay = plan.exercises?.reduce<Record<string, Exercise[]>>(
                  (acc, ex) => {
                    if (!acc[ex.day]) acc[ex.day] = []
                    acc[ex.day].push(ex)
                    return acc
                  },
                  {}
                ) ?? {}

                return (
                  <Card key={plan.id} className="border-border overflow-hidden">
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Dumbbell className="w-4 h-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{plan.title}</p>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            {plan.goal && <Badge variant="secondary" className="text-xs capitalize">{plan.goal}</Badge>}
                            {plan.difficulty && <Badge variant="outline" className="text-xs capitalize">{plan.difficulty}</Badge>}
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(plan.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        <button
                          onClick={(e) => { e.stopPropagation(); deletePlan(plan.id) }}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10"
                          aria-label="Delete plan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border divide-y divide-border">
                        {Object.entries(exercisesByDay).map(([day, exercises]) => (
                          <div key={day}>
                            <div className="px-4 py-2.5 bg-muted/20">
                              <p className="text-xs font-semibold text-primary uppercase tracking-wider">{day}</p>
                            </div>
                            {exercises.map((ex, i) => (
                              <div key={i} className="flex items-center justify-between px-4 py-2.5 hover:bg-muted/20 transition-colors">
                                <p className="text-sm text-foreground">{ex.name}</p>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <span className="bg-muted px-2 py-0.5 rounded">{ex.sets}×{ex.reps}</span>
                                  <span className="bg-muted px-2 py-0.5 rounded">{ex.rest_seconds}s</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                )
              })
            )}
          </TabsContent>

          {/* Nutrition Tab */}
          <TabsContent value="nutrition" className="space-y-4">
            {Object.keys(nutritionByDate).length === 0 ? (
              <Card className="border-border">
                <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
                  <Apple className="w-12 h-12 text-muted-foreground opacity-30" />
                  <p className="text-sm text-muted-foreground">No nutrition logs yet.</p>
                  <Button asChild size="sm">
                    <a href="/nutrition">Start logging</a>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              Object.entries(nutritionByDate).map(([date, entries]) => {
                const dayTotal = entries.reduce(
                  (acc, e) => ({ cal: acc.cal + e.calories, p: acc.p + e.protein, c: acc.c + e.carbs, f: acc.f + e.fats }),
                  { cal: 0, p: 0, c: 0, f: 0 }
                )
                return (
                  <Card key={date} className="border-border">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {format(new Date(date), "EEEE, MMMM d yyyy")}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">{dayTotal.cal} kcal</span>
                          <span>P:{dayTotal.p}g</span>
                          <span>C:{dayTotal.c}g</span>
                          <span>F:{dayTotal.f}g</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-1.5">
                      {entries.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground truncate">{entry.food_name}</p>
                            {entry.serving_size && (
                              <p className="text-xs text-muted-foreground">{entry.serving_size}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mx-3 flex-shrink-0">
                            <span className="text-foreground font-semibold">{entry.calories} kcal</span>
                          </div>
                          <button
                            onClick={() => deleteNutritionEntry(entry.id)}
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors rounded"
                            aria-label="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
