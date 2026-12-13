import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

export function SignupPage({ lang }: { lang: Lang }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [studentName, setStudentName] = useState("")
  const [studentPhone, setStudentPhone] = useState("")
  const [parentPhone, setParentPhone] = useState("")
  const [relationship, setRelationship] = useState("")
  const [role, setRole] = useState<"student" | "parent" | "teacher">("student")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()
  const label = (key: string) => t(key as any, lang)

  const isParentOrStudent = role === "student" || role === "parent"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      toast({
        title: label("signup.mismatch_passwords"),
        description: "Please confirm your password correctly",
        variant: "destructive",
      })
      return
    }
    if (!name || !email || !password || !confirm) {
      toast({
        title: label("signup.complete_fields"),
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }
    if (isParentOrStudent && (!studentName || !studentPhone || !parentPhone || !relationship)) {
      toast({
        title: label("signup.complete_fields"),
        description: "Please fill in the student name, phone numbers, relationship, and role.",
        variant: "destructive",
      })
      return
    }
    setLoading(true)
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
            role,
          },
        },
      })
      if (error) throw error

      if (data.user) {
        try {
          const profileRole = role === "parent" ? "student" : role
          const { error: profileError } = await supabase.from("profiles").insert({
            id: data.user.id,
            email,
            full_name: name,
            role: profileRole,
            student_phone: isParentOrStudent ? studentPhone : undefined,
            parent_phone: isParentOrStudent ? parentPhone : undefined,
            relationship: isParentOrStudent ? relationship : undefined,
          })
          if (profileError) throw profileError
        } catch {
          toast({
            title: label("signup.account_created"),
            description: label("signup.profile_failed"),
            variant: "default",
          })
          navigate(getHomePath(role), { replace: true })
          return
        }
      }

      toast({ title: label("signup.account_created"), description: label("signup.welcome") })
      navigate(getHomePath(role), { replace: true })
    } catch {
      toast({
        title: label("signup.signup_failed"),
        description: label("signup.check_data") + " " + label("login.configure_supabase"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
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
              <span className="text-primary font-bold">M</span>
              <span>Mr. Aly Eldeen</span>
            </Link>
            <h2 className="text-2xl font-bold text-text mb-2">{label("signup.title")}</h2>
            <p className="text-muted">{label("signup.subtitle")}</p>
          </div>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>{label("signup.create_account")}</CardTitle>
              <CardDescription>{label("signup.start_journey")}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{label("signup.full_name")}</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Ahmed Mohamed Ali"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{label("signup.email")}</Label>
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
                  <Label htmlFor="password">{label("signup.password")}</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">{label("signup.confirm_password")}</Label>
                  <Input
                    id="confirm"
                    type="password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                </div>
                {isParentOrStudent && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="student-name">{label("signup.student_name")}</Label>
                      <Input
                        id="student-name"
                        type="text"
                        placeholder="Ahmed Mohamed Ali"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="student-phone">{label("signup.student_phone")}</Label>
                      <Input
                        id="student-phone"
                        type="tel"
                        placeholder="+20 100 000 0000"
                        value={studentPhone}
                        onChange={(e) => setStudentPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="parent-phone">{label("signup.parent_phone")}</Label>
                      <Input
                        id="parent-phone"
                        type="tel"
                        placeholder="+20 100 000 0000"
                        value={parentPhone}
                        onChange={(e) => setParentPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="relationship">{label("signup.relationship")}</Label>
                      <Select value={relationship} onValueChange={(v) => setRelationship(v ?? "")}>
                        <SelectTrigger id="relationship-trigger">
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="father">{label("signup.father")}</SelectItem>
                          <SelectItem value="mother">{label("signup.mother")}</SelectItem>
                          <SelectItem value="other">{label("signup.other")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label htmlFor="role">{label("signup.role")}</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as "student" | "parent" | "teacher")}>
                    <SelectTrigger id="role-trigger">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">{label("signup.student")}</SelectItem>
                      <SelectItem value="parent">{label("signup.parent")}</SelectItem>
                      <SelectItem value="teacher">{label("signup.teacher")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full py-3" disabled={loading}>
                  {loading ? label("signup.creating") : label("signup.create_account_btn")}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="pt-6">
              <p className="text-center text-sm text-muted">
                {label("signup.have_account")}{" "}
                <Link to="/login" className="text-primary hover:underline">
                  {label("signup.sign_in")}
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
