export type PasswordLevel = 0 | 1 | 2 | 3 | 4

export const PASSWORD_LEVELS: Record<
  PasswordLevel,
  { label: string; color: string; bg: string; border: string }
> = {
  0: { label: "Very Weak", color: "#ef4444", bg: "#ef4444/08", border: "#ef4444/30" },
  1: { label: "Weak", color: "#f97316", bg: "#f97316/08", border: "#f97316/30" },
  2: { label: "Fair", color: "#eab308", bg: "#eab308/08", border: "#eab308/30" },
  3: { label: "Strong", color: "#3b82f6", bg: "#3b82f6/08", border: "#3b82f6/30" },
  4: { label: "Very Strong", color: "#22c55e", bg: "#22c55e/08", border: "#22c55e/30" },
}

export interface PasswordRequirement {
  id: "length" | "uppercase" | "lowercase" | "number" | "special"
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  { id: "length", label: "At least 12 characters", test: (v) => v.length >= 12 },
  { id: "uppercase", label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "lowercase", label: "At least one lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "number", label: "At least one number", test: (v) => /\d/.test(v) },
  { id: "special", label: "At least one special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
]

// Common / predictable passwords to reject even when they technically meet the rules.
const COMMON_PASSWORDS = new Set([
  "password", "123456", "123456789", "12345678", "12345", "1234567", "1234567890",
  "qwerty", "abc123", "password1", "admin", "welcome", "monkey", "dragon", "master",
  "login", "letmein", "football", "iloveyou", "starwars", "access", "passw0rd",
  "123123", "111111", "000000", "123321", "654321", "987654321", "7777777",
  "superman", "batman", "trustno1", "sunshine", "princess", "hello", "freedom",
  "whatever", "zaq1zaq1", "michael", "ashley", "daniel", "charlie", "jordan",
  "matthew", "andrew", "joshua", "christopher", "robert", "thomas", "james",
  "mohamed", "ahmed", "ali", "omar", "sara", "layla", "khaled", "nour",
  "123456a", "a123456", "qwertyuiop", "azertyuiop",
])

function hasRepeatedChars(value: string): boolean {
  return /(.)\1{2,}/.test(value)
}

function hasSequences(value: string): boolean {
  const lower = value.toLowerCase()
  const sequences = [
    "012", "123", "234", "345", "456", "567", "678", "789", "890",
    "abc", "bcd", "cde", "def", "efg", "fgh", "ghi", "hij", "ijk", "jkl",
    "klm", "lmn", "mno", "nop", "opq", "pqr", "qrs", "rst", "stu", "tuv",
    "uvw", "vwx", "wxy", "xyz",
    "qwe", "wer", "ert", "rty", "tyu", "yui", "uio", "iop",
    "asd", "sdf", "dfg", "fgh", "ghj", "hjk", "jkl",
    "zxc", "xcv", "cvb", "vbn", "bnm",
  ]
  return sequences.some((seq) => lower.includes(seq))
}

function isKeyboardWalk(value: string): boolean {
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"]
  const lower = value.toLowerCase()
  let walk = 0
  for (let i = 1; i < lower.length; i++) {
    const prev = lower[i - 1]
    const curr = lower[i]
    let adjacent = false
    for (const row of rows) {
      const p = row.indexOf(prev)
      const c = row.indexOf(curr)
      if (p !== -1 && c !== -1 && Math.abs(p - c) === 1) {
        adjacent = true
        break
      }
    }
    if (adjacent) walk += 1
    else walk = 0
    if (walk >= 3) return true
  }
  return false
}

export function isCommonOrPredictable(value: string): boolean {
  const v = value.trim().toLowerCase()
  if (v.length < 4) return true
  if (COMMON_PASSWORDS.has(v)) return true
  if (hasRepeatedChars(v)) return true
  if (hasSequences(v)) return true
  if (isKeyboardWalk(v)) return true
  return false
}

function entropy(value: string): number {
  let pool = 0
  if (/[a-z]/.test(value)) pool += 26
  if (/[A-Z]/.test(value)) pool += 26
  if (/\d/.test(value)) pool += 10
  if (/[^A-Za-z0-9]/.test(value)) pool += 33
  return value.length * Math.log2(Math.max(pool, 1))
}

export interface PasswordEvaluation {
  score: number
  level: PasswordLevel
  label: string
  color: string
  bg: string
  border: string
  requirements: { id: PasswordRequirement["id"]; label: string; met: boolean }[]
  metCount: number
  suggestions: string[]
  isCommon: boolean
  entropy: number
}

export function evaluatePassword(value: string): PasswordEvaluation {
  const requirements = PASSWORD_REQUIREMENTS.map((r) => ({
    id: r.id,
    label: r.label,
    met: r.test(value),
  }))
  const metCount = requirements.filter((r) => r.met).length
  const isCommon = isCommonOrPredictable(value)
  const entr = entropy(value)

  let score: PasswordLevel = 0
  if (value.length === 0) {
    score = 0
  } else if (isCommon || value.length < 6) {
    score = 0
  } else if (entr < 34) {
    score = 1
  } else if (entr < 52) {
    score = 2
  } else if (entr < 72) {
    score = 3
  } else {
    score = 4
  }

  const style = PASSWORD_LEVELS[score]
  const suggestions: string[] = []
  if (value.length > 0) {
    if (!requirements[0].met) suggestions.push("Make it longer (12+ characters).")
    if (!requirements[1].met) suggestions.push("Add an uppercase letter.")
    if (!requirements[2].met) suggestions.push("Add a lowercase letter.")
    if (!requirements[3].met) suggestions.push("Add a number.")
    if (!requirements[4].met) suggestions.push("Add a special character.")
    if (isCommon) suggestions.push("Avoid common or predictable passwords.")
    if (score <= 1 && !isCommon) suggestions.push("Combine unrelated words or use a passphrase.")
  }

  return {
    score,
    level: score,
    label: style.label,
    color: style.color,
    bg: style.bg,
    border: style.border,
    requirements,
    metCount,
    suggestions,
    isCommon,
    entropy: entr,
  }
}
