import { generateText } from "ai"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

const planSchema = z.object({
  title: z.string(),
  goal: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  duration_weeks: z.number(),
  days_per_week: z.number(),
  exercises: z.array(
    z.object({
      day: z.string(),
      name: z.string(),
      sets: z.number(),
      reps: z.string(),
      rest_seconds: z.number(),
      notes: z.string().nullable(),
    })
  ),
  notes: z.string().nullable(),
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { goal, difficulty, daysPerWeek, fitnessLevel, equipment, focusAreas } = body

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      system: `You are an expert personal trainer. You MUST respond with valid JSON only — no markdown, no code blocks, no extra text.
The JSON must match this exact structure:
{
  "title": "string",
  "goal": "string",
  "difficulty": "beginner" | "intermediate" | "advanced",
  "duration_weeks": number,
  "days_per_week": number,
  "exercises": [
    {
      "day": "string (e.g. Day 1 - Push)",
      "name": "string",
      "sets": number,
      "reps": "string (e.g. 8-12)",
      "rest_seconds": number,
      "notes": "string or null"
    }
  ],
  "notes": "string or null"
}
Structure exercises by day (e.g. "Day 1 - Push", "Day 2 - Pull", "Day 3 - Legs"). Use standard exercise names. Keep notes concise.`,
      prompt: `Create a ${difficulty} workout plan:
- Goal: ${goal}
- Fitness level: ${fitnessLevel}
- Days per week: ${daysPerWeek}
- Available equipment: ${equipment}
- Focus areas: ${focusAreas}
- Duration: 8 weeks

Generate exactly ${daysPerWeek} unique training days, each with 4-6 exercises. Return JSON only.`,
    })

    // Strip any accidental markdown code fences
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
    const parsed = JSON.parse(cleaned)
    const plan = planSchema.parse(parsed)

    return NextResponse.json({ plan })
  } catch (error) {
    console.error("[generate-plan] error:", error)
    const msg = error instanceof Error ? error.message : "Failed to generate plan"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
