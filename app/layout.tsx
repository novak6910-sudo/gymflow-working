import "./globals.css"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { XPProvider } from "@/lib/context/xp-context"
import { Toaster } from "sonner"
import { SpeedInsights } from "@vercel/speed-insights/next"
import type React from "react"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "Flow Gym — Train Smarter. Get Stronger.",
  description:
    "AI-powered workout plans, nutrition tracking, and progress analytics. Your complete gym companion.",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1527" },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <XPProvider>
            {children}
            <Toaster richColors position="bottom-right" />
          </XPProvider>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  )
}
