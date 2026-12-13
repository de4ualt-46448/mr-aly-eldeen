import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CheckCircle2, Loader2, ArrowRight } from "lucide-react"
import { useToast } from "@/components/ui/toast"
import { supabase } from "@/lib/supabase"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { motion, AnimatePresence } from "framer-motion"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface ForgotPasswordFormProps {
  lang: Lang
  onSwitchToLogin: () => void
}

export function ForgotPasswordForm({ lang, onSwitchToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const [error, setError] = React.useState(false)
  const { toast } = useToast()
  const label = (key: string) => t(key as any, lang)

  const isValidEmail = EMAIL_REGEX.test(email.trim())

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (!email || !isValidEmail) {
      setError(true)
      return
    }
    setError(false)
    setLoading(true)
    try {
      const { error: supabaseError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback`,
      })
      if (supabaseError) throw supabaseError
      setSent(true)
      toast({ title: label("auth.reset_sent"), description: label("auth.reset_sent_desc") })
    } catch {
      // Never reveal whether the account exists.
      setSent(true)
      toast({ title: label("auth.reset_sent"), description: label("auth.reset_sent_desc") })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={sent ? "confirm" : "form"}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="space-y-5"
      >
      <motion.form
        initial={{ opacity: 0 }}
        animate={sent ? { opacity: 0 } : { opacity: 1 }}
        exit={{ opacity: 0 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="flex items-center gap-2 mb-1">
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="-ml-1 rounded-lg p-1.5 text-muted hover:text-text hover:bg-surface/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <Label htmlFor="auth-reset-email">{label("auth.reset_password")}</Label>
        </div>
        <p className="text-sm text-muted max-w-md">
          {label("auth.reset_instructions")}
        </p>
        <div className="space-y-2">
          <Label htmlFor="auth-reset-email-field">{label("login.email")}</Label>
          <Input
            id="auth-reset-email-field"
            type="email"
            autoComplete="email"
            placeholder="example@school.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError(false)
            }}
            required
            disabled={loading}
            className={cnError(loading, error)}
          />
          {error && (
            <p className="text-xs text-destructive">{label("auth.enter_valid_email")}</p>
          )}
        </div>
        <Button
          type="submit"
          className="w-full py-3.5 text-base font-semibold"
          disabled={loading || !isValidEmail}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 shrink-0 mr-2" />
              {label("auth.sending")}
            </>
          ) : (
            <>
              {label("auth.send_reset_link")} <ArrowRight className="ml-2 h-4 w-4 shrink-0" />
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onSwitchToLogin}
          disabled={loading}
          className="w-full py-2.5 text-sm font-medium"
        >
          {label("auth.back_to_sign_in")}
        </Button>
      </motion.form>

      {sent && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 py-2"
        >
          <div className="flex items-center justify-center">
            <div className="h-12 w-12 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-text">{label("auth.reset_email_sent")}</h3>
          <p className="text-sm text-muted leading-relaxed max-w-md mx-auto">
            {label("auth.reset_check_email")}
          </p>
          <p className="text-xs text-muted/70 max-w-md mx-auto">
            {label("auth.reset_if_not_received")}
          </p>
          <Button
            type="button"
            onClick={onSwitchToLogin}
            className="w-full py-3 text-base font-semibold"
          >
            {label("auth.back_to_sign_in")}
          </Button>
        </motion.div>
      )}
    </motion.div>
    </AnimatePresence>
  )
}

function cnError(loading: boolean, error: boolean): string {
  return [
    loading ? "opacity-70" : undefined,
    error && "border-destructive ring-1 ring-destructive/60",
  ]
    .filter(Boolean)
    .join(" ")
}
