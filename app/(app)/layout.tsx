import NavigationBar from "@/app/components/Topbar"
import type React from "react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavigationBar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
