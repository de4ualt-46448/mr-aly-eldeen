import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type PasswordFieldProps = {
  id: string
  label: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  disabled?: boolean
  error?: string
  showStrength?: boolean
}

export function PasswordField({
  id,
  label,
  placeholder = "••••••••",
  value,
  onChange,
  required = true,
  disabled = false,
  error,
  showStrength = false,
}: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false)
  const [isFocused, setIsFocused] = React.useState(false)
  const [hasError, setHasError] = React.useState(false)
  const [shake, setShake] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const toggleVisibility = () => {
    const el = inputRef.current
    if (!el) return
    const selectionStart = el.selectionStart
    const selectionEnd = el.selectionEnd
    setVisible((prev) => {
      const next = !prev
      requestAnimationFrame(() => {
        el.setSelectionRange(selectionStart, selectionEnd)
      })
      return next
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " && (e.target as HTMLElement).getAttribute("role") === "button") {
      e.preventDefault()
      toggleVisibility()
    }
  }

  React.useEffect(() => {
    if (error && !hasError) setHasError(true)
    if (!error && hasError) setHasError(false)
  }, [error, hasError])

  React.useEffect(() => {
    if (error) setShake((s) => s + 1)
  }, [error])

  const borderColor = hasError ? "#ef4444" : isFocused ? "#3b82f6" : undefined

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={cn("relative", shake ? "auth-shake" : undefined)}
    >
      <div className="flex items-center gap-2 mb-1">
        <Label htmlFor={id} className={cn(hasError && "text-red-500")}>
          {label}
        </Label>
        {showStrength ? (
          <button
            type="button"
            onClick={toggleVisibility}
            aria-pressed={visible}
            aria-label={visible ? "Hide password" : "Show password"}
            className="rounded-lg p-1.5 text-muted hover:text-text hover:bg-surface/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onKeyDown={handleKeyDown}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : null}
      </div>
      <Input
        ref={inputRef}
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        required={required}
        disabled={disabled}
        className={cn(
          "pr-10 text-base transition-colors duration-200",
          borderColor ? `border-${borderColor === "#3b82f6" ? "primary" : "destructive"}` : "",
          borderColor && `ring-1 ring-${borderColor === "#3b82f6" ? "primary/80" : "destructive/60"}`,
          disabled && "cursor-not-allowed opacity-60"
        )}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="mt-1.5 text-xs text-destructive leading-tight"
        >
          {error}
        </motion.p>
      )}
    </motion.div>
  )
}
