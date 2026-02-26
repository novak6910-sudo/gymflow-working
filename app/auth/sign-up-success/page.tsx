import Link from "next/link"
import { Dumbbell, MailCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary shadow-lg">
            <Dumbbell className="w-7 h-7 text-primary-foreground" />
          </div>
        </div>

        <Card className="border-border shadow-sm text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-3">
              <div className="w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center">
                <MailCheck className="w-7 h-7 text-accent" />
              </div>
            </div>
            <CardTitle className="text-xl">Check your email</CardTitle>
            <CardDescription>
              We sent you a confirmation link. Please check your inbox and click the link to
              activate your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6">
              Once confirmed, you can sign in and start tracking your fitness journey.
            </p>
            <Button asChild className="w-full">
              <Link href="/auth/login">Back to sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
