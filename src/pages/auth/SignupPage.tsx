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

export function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [studentName, setStudentName] = useState("")
  const [studentPhone, setStudentPhone] = useState("")
  const [parentPhone, setParentPhone] = useState("")
  const [relationship, setRelationship] = useState("")
  const [role, setRole] = useState<"student" | "parent">("student")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      toast({
        title: "كلمات المرور غير متطابقة",
        description: "تأكد من تأكيد كلمة المرور بشكل صحيح",
        variant: "destructive",
      })
      return
    }
    if (!studentName || !studentPhone || !parentPhone || !relationship || !role) {
      toast({
        title: "يرجى إكمال جميع الحقول",
        description: "تأكد من إدخال اسم الطالب ورقمي الهاتف والعلاقة والدور.",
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

      // Create a profile record in the profiles table after successful sign-up.
      // The profiles table RLS insert policy allows auth.uid() = id with role = 'student'.
      // The form exposes "student" | "parent" but the DB check constraint only allows
      // 'student' | 'teacher' | 'admin', so map "parent" to "student" for the profile row.
      if (data.user) {
        try {
          const profileRole = role === "parent" ? "student" : role
          const { error: profileError } = await supabase.from("profiles").insert({
            id: data.user.id,
            email,
            full_name: name,
            role: profileRole,
            student_phone: studentPhone,
            parent_phone: parentPhone,
            relationship,
          })
          if (profileError) throw profileError
        } catch {
          // Profile row creation failed but the auth account was created.
          // Graceful fallback: do not crash, still log the user in.
          toast({
            title: "تم إنشاء الحساب",
            description:
              "مرحباً بك في المنصة. تعذر إنشاء ملف التعريف، يرجى مراجعة إعدادات الحساب لاحقاً.",
            variant: "default",
          })
          navigate(getHomePath(role), { replace: true })
          return
        }
      }

      toast({ title: "تم إنشاء الحساب", description: "مرحباً بك في المنصة." })
      navigate(getHomePath(role), { replace: true })
    } catch {
      toast({
        title: "تعذر إنشاء الحساب",
        description:
          "تأكد من البيانات. لتفعيل الربط الحقيقي، أضف بيانات Supabase في ملف .env",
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
              <span className="text-primary font-bold">م</span>
              <span>السيد Aly Eldeen</span>
            </Link>
            <h2 className="text-2xl font-bold text-text mb-2">إنشاء حساب جديد</h2>
            <p className="text-muted">
              انضم إلى المنصة وسجل تقدمك في دروس الرياضيات.
            </p>
          </div>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>إنشاء حساب</CardTitle>
              <CardDescription>
                ابدأ رحلتك التعليمية بخطوة واحدة
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">الاسم الكامل</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="أحمد محمد علي"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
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
                  <Label htmlFor="password">كلمة المرور</Label>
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
                  <Label htmlFor="confirm">تأكيد كلمة المرور</Label>
                  <Input
                    id="confirm"
                    type="password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-name">اسم الطالب</Label>
                  <Input
                    id="student-name"
                    type="text"
                    placeholder="أحمد محمد علي"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-phone">رقم هاتف الطالب</Label>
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
                  <Label htmlFor="parent-phone">رقم هاتف ولي الأمر</Label>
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
                  <Label htmlFor="relationship">هذا الرقم لـ</Label>
                  <Select
                    value={relationship}
                    onValueChange={(v) => setRelationship(v)}
                  >
                    <SelectTrigger id="relationship-trigger">
                      <SelectValue placeholder="اختر علاقة الرقم" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="father">الأب</SelectItem>
                      <SelectItem value="mother">الأم</SelectItem>
                      <SelectItem value="other">شخص آخر</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">من هو هذا المستخدم؟</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as "student" | "parent")}>
                    <SelectTrigger id="role-trigger">
                      <SelectValue placeholder="اختر الدور" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">طالب</SelectItem>
                      <SelectItem value="parent">ولي أمر</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full py-3" disabled={loading}>
                  {loading ? "جاري الإنشاء..." : "إنشاء الحساب"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="pt-6">
              <p className="text-center text-sm text-muted">
                لديك حساب بالفعل؟{" "}
                <Link to="/login" className="text-primary hover:underline">
                  تسجيل الدخول
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
