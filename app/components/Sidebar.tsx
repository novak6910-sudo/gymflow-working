"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useXP } from "@/lib/context/xp-context"
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  History,
  Settings,
  Crown,
  Zap,
} from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Dumbbell, label: "Plan Generator", href: "/plan-generator" },
  { icon: Apple, label: "Nutrition", href: "/nutrition" },
  { icon: History, label: "History", href: "/history" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { profile, level, xpProgress, xpToNextLevel, totalXP } = useXP()

  const displayName = profile?.full_name ?? "Athlete"
  const isPremium = profile?.is_premium ?? false

  return (
    <aside
      className={cn(
        "flex flex-col w-64 h-screen sticky top-0 flex-shrink-0",
        // Light mode: deep navy. Dark mode: even deeper.
        "bg-[#0f1c35] dark:bg-[#080f1e]",
        "border-r border-white/10"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 border border-white/20">
          <Dumbbell className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">Flow Gym</span>
      </div>

      {/* User + XP */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
            {isPremium ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                <Crown className="w-3 h-3" /> PRO
              </span>
            ) : (
              <Link href="/settings" className="text-xs text-white/50 hover:text-amber-400 transition-colors">
                Free — Upgrade
              </Link>
            )}
          </div>
        </div>

        {/* XP bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-white/70">
              <Zap className="w-3 h-3 text-cyan-400" />
              <span className="font-medium">Level {level}</span>
            </div>
            <span className="text-xs text-white/40">{xpToNextLevel} to next</span>
          </div>
          <Progress value={xpProgress} className="h-1.5 bg-white/10 [&>div]:bg-cyan-400" />
          <p className="text-xs text-white/35 text-right">{totalXP} XP total</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-white/15 text-white border border-white/20 shadow-sm"
                  : "text-white/65 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Upgrade nudge for free users */}
      {!isPremium && (
        <div className="px-3 pb-4">
          <Link
            href="/settings"
            className="flex items-center gap-3 px-3 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 transition-all group"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-amber-400 group-hover:text-amber-300">Upgrade to Premium</p>
              <p className="text-xs text-white/40 truncate">€2.99/month</p>
            </div>
          </Link>
        </div>
      )}
    </aside>
  )
}
