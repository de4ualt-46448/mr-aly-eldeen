import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useToast } from "@/components/ui/toast"
import { supabase } from "@/lib/supabase"
import { getHomePath } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

type Role = "student" | "teacher" | "admin"

export function LoginPage({ lang }: { lang: Lang }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()
  const label = (key: string) => t(key as any, lang)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      const role = (data.user?.user_metadata?.role as Role) ?? "student"
      toast({ title: label("login.success"), description: label("login.welcome_back") })
      navigate(getHomePath(role), { replace: true })
    } catch {
      toast({
        title: label("login.failed"),
        description: label("login.check_credentials") + " " + label("login.configure_supabase"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
      })
      if (error) throw error
    } catch {
      toast({
        title: label("login.google_failed"),
        description: label("login.enable_google_provider"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApple = () => {
    toast({
      title: label("login.apple"),
      description: label("login.apple_coming"),
      variant: "destructive",
    })
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto">
          <div className="mb-8 text-center">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 text-text font-bold text-lg mb-4"
            >
              <span className="text-primary font-bold">م</span>
              <span>السيد Aly Eldeen</span>
            </Link>
            <h2 className="text-2xl font-bold text-text mb-2">{label("login.title")}</h2>
            <p className="text-muted">{label("login.subtitle")}</p>
          </div>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>{label("login.title")}</CardTitle>
              <CardDescription>{label("login.subtitle")}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{label("login.email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@school.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{label("login.password")}</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full py-3"
                  disabled={loading}
                >
                  {loading ? label("login.signing_in") : label("login.sign_in")}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="pt-6">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="w-full" onClick={handleGoogle}>
                  {label("login.google")}
                </Button>
                <Button variant="outline" className="w-full" onClick={handleApple}>
                  {label("login.apple")}
                </Button>
              </div>
              <p className="text-center text-sm text-muted mt-6">
                {label("login.no_account")}{" "}
                <Link to="/signup" className="text-primary hover:underline">
                  {label("login.create_account")}
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
