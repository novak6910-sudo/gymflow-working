import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardClient from "./DashboardClient"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  // Fetch today's nutrition totals
  const today = new Date().toISOString().split("T")[0]
  const { data: nutritionLogs } = await supabase
    .from("nutrition_logs")
    .select("calories, protein, carbs, fats")
    .eq("user_id", user.id)
    .eq("log_date", today)

  const todayCalories = nutritionLogs?.reduce((sum, l) => sum + (l.calories ?? 0), 0) ?? 0
  const todayProtein = nutritionLogs?.reduce((sum, l) => sum + (l.protein ?? 0), 0) ?? 0

  // Fetch water intake today
  const { data: waterData } = await supabase
    .from("water_intake")
    .select("amount_ml")
    .eq("user_id", user.id)
    .eq("log_date", today)

  const todayWater = waterData?.reduce((sum, w) => sum + (w.amount_ml ?? 0), 0) ?? 0

  // Fetch saved plans count
  const { count: savedPlansCount } = await supabase
    .from("workout_plans")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)

  // Fetch recent workout plans
  const { data: recentPlans } = await supabase
    .from("workout_plans")
    .select("id, title, created_at, goal, difficulty")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(3)

  return (
    <DashboardClient
      todayCalories={todayCalories}
      todayProtein={todayProtein}
      todayWaterMl={todayWater}
      savedPlansCount={savedPlansCount ?? 0}
      recentPlans={recentPlans ?? []}
    />
  )
}
