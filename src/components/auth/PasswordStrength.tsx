import * as React from "react"
import { Check, AlertCircle, ShieldCheck, AlertTriangle } from "lucide-react"
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion"
import { cn } from "@/lib/utils"
import { evaluatePassword, PASSWORD_LEVELS, type PasswordEvaluation } from "@/lib/password"

type PasswordStrengthProps = {
  value: string
  className?: string
}

export function PasswordStrength({ value, className }: PasswordStrengthProps) {
  const evalResult: PasswordEvaluation = React.useMemo(() => evaluatePassword(value), [value])

  // Spring-bound progress so the bar feels physical.
  const progress = useMotionValue(0)
  const springProgress = useSpring(progress, { stiffness: 300, damping: 22 })

  React.useEffect(() => {
    progress.set(evalResult.score / 4)
  }, [progress, evalResult.score])

  const barWidth = useTransform(springProgress, (x) => `${x * 100}%`)

  const levelStyle = PASSWORD_LEVELS[evalResult.level]

  return (
    <section className={cn("space-y-4", className)}>
      {/* Strength header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {evalResult.level >= 3 ? (
            <ShieldCheck className={cn("h-4 w-4", levelStyle.color === "#3b82f6" ? "text-primary" : "text-green-500")} />
          ) : (
            <AlertCircle className="h-4 w-4 text-muted" />
          )}
          <span className={cn("text-sm font-semibold", levelStyle.color === "#3b82f6" || levelStyle.color === "#22c55e" ? "text-primary" : "text-text")}>
            {evalResult.label}
          </span>
        </div>
        <span className="text-xs font-medium text-muted">{evalResult.metCount} / 5 met</span>
      </div>

      {/* Animated progress bar */}
      <div className="w-full h-1.5 rounded-full border border-border/60 bg-surface/50 overflow-hidden">
        <motion.div
          className="h-full rounded-full transition-colors"
          style={{
            backgroundColor: levelStyle.color,
            width: barWidth,
            boxShadow: `0 0 14px ${levelStyle.color}40`,
          }}
        />
      </div>

      {/* Requirements checklist */}
      <div className="space-y-2">
        {evalResult.requirements.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            className={cn(
              "flex items-center gap-2.5 px-2 py-2 rounded-lg border transition-colors duration-200",
              req.met ? "border-primary/20 bg-primary/5" : "border-border/50",
            )}
          >
            <motion.span
              animate={{ scale: req.met ? 1 : 0.95 }}
              transition={{ type: "spring", damping: 18, stiffness: 300 }}
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full shrink-0 transition-colors duration-300",
                req.met
                  ? "bg-green-500 text-white"
                  : "bg-surface/60 text-muted border border-border/60",
              )}
            >
              {req.met ? <Check className="h-3 w-3" /> : null}
            </motion.span>
            <span className={cn("text-xs leading-none", req.met ? "text-muted" : "text-muted/60")}>
              {req.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Suggestions */}
      {evalResult.suggestions.length > 0 && evalResult.level < 3 && (
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
          <p className="text-xs text-amber-300 leading-relaxed">
            {evalResult.suggestions.slice(0, 2).join(" ")}
          </p>
        </div>
      )}
    </section>
  )
}
