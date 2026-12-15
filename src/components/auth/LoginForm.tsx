import * as React from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight } from "lucide-react"
import { useToast } from "@/components/ui/toast"
import { supabase } from "@/lib/supabase"
import { getHomePath } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { PasswordField } from "./PasswordField"
import { GoogleIcon } from "./GoogleIcon"

type Role = "student" | "teacher" | "admin"

export interface LoginFormProps {
  lang: Lang
  onForgotPassword: () => void
}

export function LoginForm({ lang, onForgotPassword }: LoginFormProps) {
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [rememberMe, setRememberMe] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()
  const label = (key: string) => t(key as any, lang)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (!email || !password) {
      toast({
        title: label("common.required_field"),
        description: label("login.check_credentials"),
        variant: "destructive",
      })
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      if (!data.user) {
        throw new Error("No user returned")
      }

      // Verify the user has a profile row (signup may have created auth user
      // without a profile, which causes silent sign-in failures).
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", data.user.id)
        .single()

      if (profileError || !profile) {
        await supabase.auth.signOut()
        toast({
          title: label("login.failed"),
          description:
            "No account profile found. Please sign up first or contact the administrator.",
          variant: "destructive",
        })
        return
      }

      const role = (profile.role as Role) ?? "student"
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
    if (loading) return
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

  return (
    <>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
      <div className="space-y-2">
        <Label htmlFor="auth-email">{label("login.email")}</Label>
        <Input
          id="auth-email"
          type="email"
          autoComplete="email"
          placeholder="example@school.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          className={loading ? "opacity-70" : undefined}
        />
      </div>

      <div className="space-y-2">
        <PasswordField
          id="auth-password"
          label={label("login.password")}
          placeholder="••••••••"
          value={password}
          onChange={(v) => setPassword(v)}
          required
          disabled={loading}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="auth-remember"
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          disabled={loading}
          className="rounded border-border text-primary focus:ring-ring h-4 w-4 shrink-0"
        />
        <label htmlFor="auth-remember" className="text-sm text-muted select-none cursor-pointer disabled:opacity-50">
          {label("auth.remember_me")}
        </label>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onForgotPassword}
          disabled={loading}
          className={cn(
            "text-sm text-primary underline-offset-4 hover:underline transition-colors disabled:opacity-50 disabled:pointer-events-none",
            loading && "pointer-events-none"
          )}
        >
          {label("auth.forgot_password")}
        </button>
      </div>

      <Button
        type="submit"
        className="w-full py-3.5 text-base font-semibold"
        disabled={loading}
      >
        {loading ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-4 h-4 border-2 border-current border-transparent border-t-primary rounded-full shrink-0"
              style={{ animation: "spin 1s linear infinite" }}
            />
            <span className="mr-2">{label("auth.signing_in")}</span>
          </>
        ) : (
          <>
            {label("login.sign_in")} <ArrowRight className="ml-2 h-4 w-4 shrink-0" />
          </>
        )}
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-widest text-muted">
          <span className="px-2 bg-surface">Or continue with</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={handleGoogle}
        disabled={loading}
        className={cn("w-full py-3 text-sm font-medium", loading ? "opacity-70 pointer-events-none" : undefined)}
      >
        <GoogleIcon className="mr-2" />
        {label("login.google")}
      </Button>
      </motion.form>
    </>
  )
}
