import * as React from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react"
import { useToast } from "@/components/ui/toast"
import { supabase } from "@/lib/supabase"
import { getHomePath } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { PasswordField } from "./PasswordField"
import { PasswordStrength } from "./PasswordStrength"
import { GoogleIcon } from "./GoogleIcon"

type Role = "student" | "parent"

export interface SignupFormProps {
  lang: Lang
}

export function SignupForm({ lang }: SignupFormProps) {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [studentName, setStudentName] = React.useState("")
  const [studentPhone, setStudentPhone] = React.useState("")
  const [parentPhone, setParentPhone] = React.useState("")
  const [relationship, setRelationship] = React.useState("")
  const [otherRelationship, setOtherRelationship] = React.useState("")
  const [role, setRole] = React.useState<Role>("student")
  const [terms, setTerms] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()
  const label = (key: string) => t(key as any, lang)

  const isParentOrStudent = role === "student" || role === "parent"
  const showOtherRelationship = relationship === "other"
  const passwordsMatch = confirm.length > 0 && password === confirm

  const requiredFieldsFilled =
    Boolean(name) &&
    Boolean(email) &&
    Boolean(password) &&
    Boolean(confirm) &&
    Boolean(terms) &&
    (!isParentOrStudent ||
      (Boolean(studentName) &&
        Boolean(studentPhone) &&
        Boolean(parentPhone) &&
        (relationship !== "other" || Boolean(otherRelationship))))

  const canSubmit = requiredFieldsFilled && passwordsMatch && !loading

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (!canSubmit) {
      if (!passwordsMatch && password && confirm) {
        toast({
          title: label("signup.mismatch_passwords"),
          description: label("auth.passwords_must_match"),
          variant: "destructive",
        })
      } else if (!terms) {
        toast({
          title: label("auth.terms_required"),
          description: label("auth.terms_required_desc"),
          variant: "destructive",
        })
      } else {
        toast({
          title: label("signup.complete_fields"),
          description: label("signup.check_data"),
          variant: "destructive",
        })
      }
      return
    }
    setLoading(true)
    setSubmitted(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            student_name: studentName,
            student_phone: studentPhone,
            parent_phone: parentPhone,
            relationship,
            other_relationship: showOtherRelationship ? otherRelationship : undefined,
            role,
          },
        },
      })
      if (error) throw error

      if (!data.user) {
        toast({
          title: label("signup.signup_failed"),
          description: label("signup.check_data"),
          variant: "destructive",
        })
        return
      }

      // Always create the profile immediately after signup, regardless of email confirmation status.
      // This ensures the user can sign in once email is confirmed (or immediately if email confirmation is disabled in Supabase).
      const profileRole = role === "parent" ? "student" : role
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        email,
        full_name: name,
        role: profileRole,
        student_phone: isParentOrStudent ? studentPhone : undefined,
        parent_phone: isParentOrStudent ? parentPhone : undefined,
        relationship: isParentOrStudent ? relationship : undefined,
        other_relationship:
          isParentOrStudent && showOtherRelationship ? otherRelationship : undefined,
      })
      if (profileError) throw profileError

      // Check if session exists (email confirmation disabled in Supabase)
      const { data: sessionData } = await supabase.auth.getSession()
      if (sessionData.session) {
        // User is already signed in (email confirmation disabled)
        toast({ title: label("signup.account_created"), description: label("signup.welcome") })
        navigate(getHomePath(profileRole), { replace: true })
      } else {
        // Email confirmation is required - user needs to confirm email before signing in
        // Don't show "email sent" message - just redirect to login with success message
        toast({ title: label("signup.account_created"), description: label("signup.welcome") })
        navigate("/login", { replace: true })
      }
    } catch {
      toast({
        title: label("signup.signup_failed"),
        description: label("signup.check_data") + " " + label("login.configure_supabase"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setSubmitted(false)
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

  const confirmMatchIndicator = () => {
    if (!confirm.length) return null
    const matched = passwordsMatch
    return (
      <div
        className={cn(
          "flex items-center gap-1.5 mt-1.5 px-2.5 py-2 rounded-lg text-xs font-medium",
          matched
            ? "bg-green-500/10 border border-green-500/20 text-green-400"
            : "bg-surface/50 border border-border/60 text-red-400",
        )}
      >
        {matched ? (
          <>
            <CheckCircle2 className="h-3 w-3" />
            {label("auth.passwords_match")}
          </>
        ) : (
          <>
            <AlertCircle className="h-3 w-3" />
            {label("auth.passwords_do_not_match_short")}
          </>
        )}
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.form
        key="signup"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="space-y-2">
          <Label htmlFor="auth-signup-name">{label("signup.full_name")}</Label>
          <Input
            id="auth-signup-name"
            type="text"
            autoComplete="name"
            placeholder="Ahmed Mohamed Ali"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
            className={loading ? "opacity-70" : undefined}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="auth-signup-email">{label("signup.email")}</Label>
          <Input
            id="auth-signup-email"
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
            id="auth-signup-password"
            label={label("signup.password")}
            placeholder="••••••••"
            value={password}
            onChange={(v) => setPassword(v)}
            required
            disabled={loading}
            showStrength
          />
          <PasswordStrength value={password} />
        </div>

        <div className="space-y-2">
          <PasswordField
            id="auth-signup-confirm"
            label={label("signup.confirm_password")}
            placeholder="••••••••"
            value={confirm}
            onChange={(v) => setConfirm(v)}
            required
            disabled={loading}
            error={
              confirm.length > 0 && !passwordsMatch
                ? label("auth.passwords_do_not_match")
                : undefined
            }
          />
          {confirmMatchIndicator()}
        </div>

        {isParentOrStudent && (
          <>
            <div className="space-y-2">
              <Label htmlFor="auth-student-name">{label("signup.student_name")}</Label>
              <Input
                id="auth-student-name"
                type="text"
                placeholder="Ahmed Mohamed Ali"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-student-phone">{label("signup.student_phone")}</Label>
              <Input
                id="auth-student-phone"
                type="tel"
                placeholder="+20 100 000 0000"
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-parent-phone">{label("signup.parent_phone")}</Label>
              <Input
                id="auth-parent-phone"
                type="tel"
                placeholder="+20 100 000 0000"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-relationship">{label("signup.relationship")}</Label>
              <Select
                value={relationship}
                onValueChange={(v) => setRelationship(v ?? "")}
                disabled={loading}
              >
              <SelectTrigger id="auth-relationship-trigger">
                <SelectValue />
              </SelectTrigger>
                <SelectContent>
                  <SelectItem value="father"><SelectItemText>{label("signup.father")}</SelectItemText></SelectItem>
                  <SelectItem value="mother"><SelectItemText>{label("signup.mother")}</SelectItemText></SelectItem>
                  <SelectItem value="other"><SelectItemText>{label("signup.other")}</SelectItemText></SelectItem>
                </SelectContent>
              </Select>
              {showOtherRelationship && (
                <div className="space-y-2">
                  <Label htmlFor="auth-other-relationship">{label("auth.who_owns_number")}</Label>
                  <Input
                    id="auth-other-relationship"
                    type="text"
                    placeholder="e.g. Guardian, Uncle, Aunt"
                    value={otherRelationship}
                    onChange={(e) => setOtherRelationship(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              )}
            </div>
          </>
        )}

        <div className="space-y-2">
          <Label htmlFor="auth-role">{label("signup.role")}</Label>
          <Select
            value={role}
            onValueChange={(v) => setRole(v as Role)}
            disabled={loading}
          >
            <SelectTrigger id="auth-role-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="student"><SelectItemText>{label("signup.student")}</SelectItemText></SelectItem>
              <SelectItem value="parent"><SelectItemText>{label("signup.parent")}</SelectItemText></SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-start gap-2">
          <input
            id="auth-terms"
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            disabled={loading}
            className="rounded border-border text-primary focus:ring-ring h-4 w-4 shrink-0 mt-0.5"
          />
          <label
            htmlFor="auth-terms"
            className="text-sm text-muted select-none cursor-pointer leading-relaxed disabled:opacity-50"
          >
            {label("auth.i_accept")}{" "}
            <a
              href="#"
              className="text-primary underline underline-offset-4 hover:text-primary/80 disabled:pointer-events-none"
              onClick={(e) => e.preventDefault()}
            >
              {label("auth.terms")}
            </a>{" "}
            {label("auth.and")}
            <a
              href="#"
              className="text-primary underline underline-offset-4 hover:text-primary/80 disabled:pointer-events-none"
              onClick={(e) => e.preventDefault()}
            >
              {label("auth.privacy")}
            </a>
          </label>
        </div>

        <Button
          type="submit"
          className="w-full py-3.5 text-base font-semibold"
          disabled={!canSubmit}
        >
          {loading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-4 h-4 border-2 border-current border-transparent border-t-primary rounded-full shrink-0"
                style={{ animation: "spin 1s linear infinite" }}
              />
              <span className="mr-2">{label("auth.creating")}</span>
            </>
          ) : (
            <>
              {label("signup.create_account_btn")} <ArrowRight className="ml-2 h-4 w-4 shrink-0" />
            </>
          )}
        </Button>

        {submitted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-center gap-2 text-xs text-green-500 font-medium"
          >
            <CheckCircle2 className="h-3 w-3" /> {label("auth.account_ready")}
          </motion.div>
        )}
      </motion.form>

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
    </AnimatePresence>
  )
}
