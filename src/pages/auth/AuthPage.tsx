import * as React from "react"
import type { Lang } from "@/lib/i18n"
import { useLocation, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  AuthCard,
  AuthCardBody,
  AuthCardFooter,
  AuthCardDescription,
  AuthCardHeader,
  AuthCardTitle,
  BrandLink,
  CloseButton,
} from "@/components/auth/AuthCard"
import { LoginForm } from "@/components/auth/LoginForm"
import { SignupForm } from "@/components/auth/SignupForm"
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm"

type AuthMode = "login" | "signup" | "forgot"

export interface AuthPageProps {
  lang: Lang
  initialMode?: AuthMode
}

export function AuthPage({ lang, initialMode }: AuthPageProps) {
  const [mode, setMode] = React.useState<AuthMode>(initialMode ?? "login")
  const location = useLocation()
  const navigate = useNavigate()

  // Reset to the route-driven mode when the URL changes (direct navigation).
  React.useEffect(() => {
    const fromPath = location.pathname
    if (fromPath === "/signup" && mode !== "signup") setMode("signup")
    else if (fromPath === "/login" && mode !== "login") setMode("login")
  }, [location.pathname, mode])

  return (
    <div className="min-h-screen bg-background text-text selection:bg-primary/30">
      {/* Ambient background lighting */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px] animate-pulse"
          style={{ animationDuration: "12s" }}
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] rounded-full bg-primary/8 blur-[140px] animate-pulse"
          style={{ animationDelay: "-6s", animationDuration: "16s" }}
        />
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 22, stiffness: 300 }}
            className="max-w-md w-full"
          >
            <AuthCard className="relative">
              <CloseButton />
              <AuthCardHeader>
                <BrandLink />
                {mode === "login" ? (
                  <>
                    <AuthCardTitle>Sign in</AuthCardTitle>
                    <AuthCardDescription>
                      Welcome back. Enter your account details to continue.
                    </AuthCardDescription>
                  </>
                ) : mode === "signup" ? (
                  <>
                    <AuthCardTitle>Create account</AuthCardTitle>
                    <AuthCardDescription>
                      Join the platform and track your progress in math lessons.
                    </AuthCardDescription>
                  </>
                ) : (
                  <>
                    <AuthCardTitle>Reset password</AuthCardTitle>
                    <AuthCardDescription>
                      Enter your email and we will send you a reset link.
                    </AuthCardDescription>
                  </>
                )}
              </AuthCardHeader>

              <AuthCardBody>
                <AnimatePresence>
                  {mode === "login" && (
                    <LoginForm
                      key="login"
                      lang={lang}
                      onForgotPassword={() => setMode("forgot")}
                    />
                  )}
                  {mode === "signup" && (
                    <SignupForm key="signup" lang={lang} />
                  )}
                  {mode === "forgot" && (
                    <ForgotPasswordForm
                      key="forgot"
                      lang={lang}
                      onSwitchToLogin={() => setMode("login")}
                    />
                  )}
                </AnimatePresence>
              </AuthCardBody>

              <AuthCardFooter>
                {mode === "login" ? (
                  <p className="text-sm text-muted leading-relaxed">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/signup")}
                      className="text-primary font-semibold underline underline-offset-2 hover:text-primary/80"
                    >
                      Create an account
                    </button>
                  </p>
                ) : mode === "signup" ? (
                  <p className="text-sm text-muted leading-relaxed">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="text-primary font-semibold underline underline-offset-2 hover:text-primary/80"
                    >
                      Sign in
                    </button>
                  </p>
                ) : null}
              </AuthCardFooter>
            </AuthCard>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
