import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import HistoryClient from "./HistoryClient"

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: plans } = await supabase
    .from("workout_plans")
    .select("id, title, goal, difficulty, duration_weeks, days_per_week, created_at, exercises")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const { data: nutritionLogs } = await supabase
    .from("nutrition_logs")
    .select("id, food_name, calories, protein, carbs, fats, serving_size, log_date")
    .eq("user_id", user.id)
    .order("log_date", { ascending: false })
    .limit(50)

  return <HistoryClient plans={plans ?? []} nutritionLogs={nutritionLogs ?? []} />
}
