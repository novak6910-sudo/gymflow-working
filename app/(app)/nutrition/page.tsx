"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useXP } from "@/lib/context/xp-context"
import PageTitle from "@/app/components/PageTitle"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Flame, Beef, Wheat, Droplets, Plus, Trash2, Loader2, Zap } from "lucide-react"
import { toast } from "sonner"

interface NutritionLog {
  id: string
  food_name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  serving_size: string | null
}

interface WaterLog {
  id: string
  amount_ml: number
}

const CALORIE_GOAL = 2000
const PROTEIN_GOAL = 150
const CARBS_GOAL = 250
const FATS_GOAL = 65
const WATER_GOAL_ML = 2500

const WATER_PRESETS = [
  { label: "Small\n150ml", ml: 150 },
  { label: "Glass\n200ml", ml: 200 },
  { label: "Cup\n250ml", ml: 250 },
  { label: "Can\n330ml", ml: 330 },
  { label: "Bottle\n500ml", ml: 500 },
  { label: "Large\n750ml", ml: 750 },
]

export default function NutritionPage() {
  const { awardXP } = useXP()
  const supabase = createClient()
  const today = new Date().toISOString().split("T")[0]

  const [logs, setLogs] = useState<NutritionLog[]>([])
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [addingWater, setAddingWater] = useState<number | null>(null)

  // Food form
  const [foodName, setFoodName] = useState("")
  const [calories, setCalories] = useState("")
  const [protein, setProtein] = useState("")
  const [carbs, setCarbs] = useState("")
  const [fats, setFats] = useState("")
  const [servingSize, setServingSize] = useState("")

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: foodData, error: foodError } = await supabase
      .from("nutrition_logs")
      .select("id, food_name, calories, protein, carbs, fats, serving_size")
      .eq("user_id", user.id)
      .eq("log_date", today)
      .order("created_at", { ascending: false })

    const { data: waterData, error: waterError } = await supabase
      .from("water_intake")
      .select("id, amount_ml")
      .eq("user_id", user.id)
      .eq("log_date", today)

    if (foodError) console.log("[v0] food fetch error:", foodError.message)
    if (waterError) console.log("[v0] water fetch error:", waterError.message)

    setLogs((foodData as NutritionLog[]) ?? [])
    setWaterLogs((waterData as WaterLog[]) ?? [])
    setLoadingData(false)
  }, [supabase, today])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const totals = logs.reduce(
    (acc, l) => ({
      calories: acc.calories + (l.calories || 0),
      protein: acc.protein + (l.protein || 0),
      carbs: acc.carbs + (l.carbs || 0),
      fats: acc.fats + (l.fats || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  )

  const totalWaterMl = waterLogs.reduce((sum, w) => sum + (w.amount_ml || 0), 0)

  async function handleAddFood(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Not authenticated")
      setSaving(false)
      return
    }

    const { error } = await supabase.from("nutrition_logs").insert({
      user_id: user.id,
      food_name: foodName,
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fats: Number(fats),
      serving_size: servingSize || null,
      log_date: today,
    })

    if (error) {
      console.log("[v0] food insert error:", error.message, error.code, error.details)
      toast.error(`Failed to log food: ${error.message}`)
    } else {
      await awardXP("log_food")
      toast.success("+5 XP earned for logging food!")
      setFoodName(""); setCalories(""); setProtein(""); setCarbs(""); setFats(""); setServingSize("")
      setDialogOpen(false)
      await fetchData()
    }
    setSaving(false)
  }

  async function handleDeleteFood(id: string) {
    const { error } = await supabase.from("nutrition_logs").delete().eq("id", id)
    if (error) {
      toast.error("Failed to remove entry")
    } else {
      setLogs((prev) => prev.filter((l) => l.id !== id))
      toast.success("Entry removed")
    }
  }

  async function handleAddWater(ml: number) {
    setAddingWater(ml)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Not authenticated")
      setAddingWater(null)
      return
    }

    const { error } = await supabase.from("water_intake").insert({
      user_id: user.id,
      amount_ml: ml,
      log_date: today,
    })

    if (error) {
      console.log("[v0] water insert error:", error.message, error.code, error.details)
      toast.error(`Failed to log water: ${error.message}`)
    } else {
      toast.success(`${ml}ml water logged!`)
      await fetchData()
    }
    setAddingWater(null)
  }

  async function handleDeleteWater(id: string) {
    const { error } = await supabase.from("water_intake").delete().eq("id", id)
    if (!error) {
      setWaterLogs((prev) => prev.filter((w) => w.id !== id))
      toast.success("Water entry removed")
    }
  }

  const macros = [
    { label: "Calories", value: totals.calories, goal: CALORIE_GOAL, unit: "kcal", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10", bar: "bg-orange-500" },
    { label: "Protein", value: totals.protein, goal: PROTEIN_GOAL, unit: "g", icon: Beef, color: "text-rose-500", bg: "bg-rose-500/10", bar: "bg-rose-500" },
    { label: "Carbs", value: totals.carbs, goal: CARBS_GOAL, unit: "g", icon: Wheat, color: "text-amber-500", bg: "bg-amber-500/10", bar: "bg-amber-500" },
    { label: "Fats", value: totals.fats, goal: FATS_GOAL, unit: "g", icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10", bar: "bg-yellow-500" },
  ]

  return (
    <div className="flex flex-col h-full">
      <PageTitle
        title="Nutrition Tracker"
        subtitle={`Today — ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}`}
      />

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6 max-w-4xl mx-auto w-full">

        {/* Macro Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {macros.map((m) => (
            <Card key={m.label} className="border-border shadow-sm">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-7 h-7 rounded-lg ${m.bg} flex items-center justify-center flex-shrink-0`}>
                    <m.icon className={`w-3.5 h-3.5 ${m.color}`} />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
                </div>
                <p className="text-xl font-bold text-foreground leading-tight">
                  {m.value}
                  <span className="text-xs font-normal text-muted-foreground ml-1">{m.unit}</span>
                </p>
                <p className="text-xs text-muted-foreground mb-2">/ {m.goal} {m.unit}</p>
                <Progress value={Math.min((m.value / m.goal) * 100, 100)} className="h-1.5" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Water Tracker */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-500" />
                Water Intake
              </CardTitle>
              <span className="text-sm font-semibold text-foreground">
                {(totalWaterMl / 1000).toFixed(2)}L
                <span className="text-xs font-normal text-muted-foreground"> / 2.5L</span>
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={Math.min((totalWaterMl / WATER_GOAL_ML) * 100, 100)} className="h-3 rounded-full" />

            {/* Preset water buttons */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Quick add</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {WATER_PRESETS.map((preset) => (
                  <button
                    key={preset.ml}
                    onClick={() => handleAddWater(preset.ml)}
                    disabled={addingWater === preset.ml}
                    className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-border bg-muted/30 hover:bg-sky-500/10 hover:border-sky-500/40 hover:text-sky-600 transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {addingWater === preset.ml ? (
                      <Loader2 className="w-4 h-4 animate-spin mb-1" />
                    ) : (
                      <Droplets className="w-4 h-4 text-sky-500 mb-1" />
                    )}
                    {preset.label.split("\n").map((line, i) => (
                      <span key={i} className={i === 0 ? "text-xs font-semibold leading-tight text-foreground" : "text-xs text-muted-foreground leading-tight"}>
                        {line}
                      </span>
                    ))}
                  </button>
                ))}
              </div>
            </div>

            {/* Today's water log */}
            {waterLogs.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Today's log</p>
                <div className="space-y-1">
                  {waterLogs.map((w) => (
                    <div key={w.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-sky-500/5 border border-sky-500/10">
                      <div className="flex items-center gap-2">
                        <Droplets className="w-3.5 h-3.5 text-sky-500" />
                        <span className="text-sm text-foreground font-medium">{w.amount_ml} ml</span>
                      </div>
                      <button
                        onClick={() => handleDeleteWater(w.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                        aria-label="Remove water entry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Food Log */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">Food Log</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 h-8">
                  <Plus className="w-3.5 h-3.5" />
                  Add Food
                  <span className="text-xs opacity-70">(+5 XP)</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Log a food entry</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddFood} className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label>Food name</Label>
                    <Input
                      value={foodName}
                      onChange={(e) => setFoodName(e.target.value)}
                      placeholder="e.g. Chicken breast"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Serving size <span className="text-muted-foreground">(optional)</span></Label>
                    <Input
                      value={servingSize}
                      onChange={(e) => setServingSize(e.target.value)}
                      placeholder="e.g. 150g"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Calories (kcal)</Label>
                      <Input type="number" value={calories} onChange={(e) => setCalories(e.target.value)} min="0" required placeholder="0" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Protein (g)</Label>
                      <Input type="number" value={protein} onChange={(e) => setProtein(e.target.value)} min="0" required placeholder="0" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Carbs (g)</Label>
                      <Input type="number" value={carbs} onChange={(e) => setCarbs(e.target.value)} min="0" required placeholder="0" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Fats (g)</Label>
                      <Input type="number" value={fats} onChange={(e) => setFats(e.target.value)} min="0" required placeholder="0" />
                    </div>
                  </div>
                  <Button type="submit" disabled={saving} className="w-full h-11 font-semibold">
                    {saving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : "Log food entry"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {loadingData ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <Flame className="w-10 h-10 text-muted-foreground mx-auto opacity-30" />
                <p className="text-sm text-muted-foreground">No food logged today. Hit "Add Food" to start.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{log.food_name}</p>
                      {log.serving_size && (
                        <p className="text-xs text-muted-foreground">{log.serving_size}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0 mx-3">
                      <span className="font-bold text-foreground">{log.calories} kcal</span>
                      <span className="hidden sm:inline">P: {log.protein}g</span>
                      <span className="hidden sm:inline">C: {log.carbs}g</span>
                      <span className="hidden sm:inline">F: {log.fats}g</span>
                    </div>
                    <button
                      onClick={() => handleDeleteFood(log.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1 flex-shrink-0"
                      aria-label="Remove entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
