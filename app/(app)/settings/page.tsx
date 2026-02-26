"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import dynamic from "next/dynamic"
import { createClient } from "@/lib/supabase/client"
import { useXP } from "@/lib/context/xp-context"
import PageTitle from "@/app/components/PageTitle"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Moon,
  Sun,
  Crown,
  Check,
  LogOut,
  Info,
  Zap,
  Shield,
  BarChart2,
  Download,
  Star,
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

export default function SettingsPage() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { profile, level, totalXP } = useXP()
  const [loggingOut, setLoggingOut] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const isPremium = profile?.is_premium ?? false
  const displayName = profile?.full_name ?? "Athlete"

  async function handleLogout() {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const premiumFeatures = [
    { icon: Shield, label: "Unlimited saved plans" },
    { icon: BarChart2, label: "Advanced analytics" },
    { icon: Zap, label: "Bonus XP multipliers" },
    { icon: Download, label: "Export plans as PDF" },
    { icon: Star, label: "Achievement badges" },
    { icon: Crown, label: "Cloud sync across devices" },
  ]

  return (
    <div className="flex flex-col h-full">
      <PageTitle title="Settings" subtitle="Manage your account and preferences" />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-2xl mx-auto w-full">
        {/* Profile */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-xl font-bold text-primary">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{displayName}</p>
                  {isPremium && (
                    <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/25 gap-1">
                      <Crown className="w-3 h-3" /> PRO
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {profile?.id ? "Verified account" : "Free account"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Level", value: level },
                { label: "Total XP", value: totalXP },
                { label: "Plan", value: isPremium ? "Premium" : "Free" },
              ].map((stat) => (
                <div key={stat.label} className="bg-muted/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <Sun className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <Label htmlFor="theme-toggle" className="font-medium">
                    Dark mode
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {theme === "dark" ? "Currently using dark theme" : "Currently using light theme"}
                  </p>
                </div>
              </div>
              <Switch
                id="theme-toggle"
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Premium upgrade */}
        {!isPremium && (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-500" />
                    Upgrade to Premium
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Unlock all features for just{" "}
                    <span className="font-bold text-foreground">€2.99/month</span>
                  </CardDescription>
                </div>
                <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/25 text-sm font-bold">
                  €2.99/mo
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {premiumFeatures.map((feature) => (
                  <div key={feature.label} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-accent/15 flex items-center justify-center">
                      <Check className="w-3 h-3 text-accent" />
                    </div>
                    <span className="text-sm text-foreground">{feature.label}</span>
                  </div>
                ))}
              </div>
              <Button
                className="w-full h-11 font-semibold gap-2 bg-primary hover:bg-primary/90 text-white"
                onClick={() => setCheckoutOpen(true)}
              >
                <Crown className="w-4 h-4" />
                Upgrade to Premium — €2.99/month
              </Button>
            </CardContent>
          </Card>
        )}

        {isPremium && (
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Premium Active</p>
                  <p className="text-xs text-muted-foreground">
                    You have access to all premium features.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* About */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              About
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[
              { label: "App name", value: "Flow Gym" },
              { label: "Version", value: "1.0.0" },
              { label: "Built with", value: "Next.js + Supabase + AI SDK" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="text-foreground font-medium">{row.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Sign out */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="w-full h-11 gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Sign out?</AlertDialogTitle>
              <AlertDialogDescription>
                You will be redirected to the login page. Your data is safely stored in the cloud.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleLogout}
                disabled={loggingOut}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {loggingOut ? "Signing out..." : "Sign out"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Stripe Checkout Modal */}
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
