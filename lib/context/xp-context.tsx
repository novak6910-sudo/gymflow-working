"use client"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"

export type XPAction =
  | "generate_plan"
  | "save_plan"
  | "log_food"
  | "complete_daily_tracking"

const XP_VALUES: Record<XPAction, number> = {
  generate_plan: 10,
  save_plan: 15,
  log_food: 5,
  complete_daily_tracking: 20,
}

interface Profile {
  id: string
  full_name: string | null
  is_premium: boolean
  total_xp: number
  level: number
}

interface XPContextValue {
  profile: Profile | null
  totalXP: number
  level: number
  xpToNextLevel: number
  xpProgress: number // 0–100 percentage within current level
  awardXP: (action: XPAction) => Promise<void>
  refreshProfile: () => Promise<void>
}

const XPContext = createContext<XPContextValue>({
  profile: null,
  totalXP: 0,
  level: 0,
  xpToNextLevel: 100,
  xpProgress: 0,
  awardXP: async () => {},
  refreshProfile: async () => {},
})

export function XPProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const supabase = createClient()

  const refreshProfile = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, is_premium, total_xp, level")
        .eq("id", user.id)
        .single()

      if (data) setProfile(data as Profile)
    } catch {
      // Not authenticated — silently ignore
    }
  }, [supabase])

  useEffect(() => {
    refreshProfile()
  }, [refreshProfile])

  const awardXP = useCallback(async (action: XPAction) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const xpAmount = XP_VALUES[action]
      await supabase.from("xp_actions").insert({
        user_id: user.id,
        action_type: action,
        xp_earned: xpAmount,
      })

      const newXP = (profile?.total_xp ?? 0) + xpAmount
      const newLevel = Math.floor(newXP / 100)

      await supabase
        .from("profiles")
        .update({ total_xp: newXP, level: newLevel })
        .eq("id", user.id)

      setProfile((prev) =>
        prev ? { ...prev, total_xp: newXP, level: newLevel } : prev
      )
    } catch {
      // Silently ignore if not authenticated
    }
  }, [supabase, profile])

  const totalXP = profile?.total_xp ?? 0
  const level = profile?.level ?? 0
  const xpIntoCurrentLevel = totalXP % 100
  const xpProgress = xpIntoCurrentLevel
  const xpToNextLevel = 100 - xpIntoCurrentLevel

  return (
    <XPContext.Provider
      value={{ profile, totalXP, level, xpToNextLevel, xpProgress, awardXP, refreshProfile }}
    >
      {children}
    </XPContext.Provider>
  )
}

export function useXP() {
  return useContext(XPContext)
}
