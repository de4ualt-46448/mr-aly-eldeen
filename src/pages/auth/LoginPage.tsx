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

type Role = "student" | "parent" | "teacher" | "admin"

export function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) {
      toast({
        title: "Supabase غير مضبوط",
        description:
          "أضف بيانات الاعتماد (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) في ملف .env لتفعيل تسجيل الدخول، ثم أعِد تحميل الصفحة.",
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
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle()
      const metadataRole = data.user.user_metadata?.role
      const fallbackRole: Role = metadataRole === "parent" ? "parent" : "student"
      const role = (profile?.role as Role | undefined) ?? fallbackRole
      toast({ title: "تم تسجيل الدخول", description: "مرحباً بك مرة أخرى." })
      navigate(getHomePath(role), { replace: true })
    } catch {
      toast({
        title: "تعذر تسجيل الدخول",
        description:
          "تأكد من البريد الإلكتروني وكلمة المرور. لتفعيل الربط الحقيقي، أضف بيانات Supabase في ملف .env",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    if (!supabase) {
      toast({
        title: "Supabase غير مضبوط",
        description:
          "أضف بيانات الاعتماد (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) في ملف .env لتفعيل تسجيل الدخول عبر جوجل.",
        variant: "destructive",
      })
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
      })
      if (error) throw error
    } catch {
      toast({
        title: "تعذر تسجيل الدخول عبر جوجل",
        description:
          "فعّل موفر Google في Supabase وأضف رابط إعادة التوجيه في إعدادات المصادقة.",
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
            <h2 className="text-2xl font-bold text-text mb-2">تسجيل الدخول</h2>
            <p className="text-muted">
              أدخل بيانات حسابك للوصول إلى لوحتك التعليمية.
            </p>
          </div>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>تسجيل الدخول</CardTitle>
              <CardDescription>
                أدخل بريدك الإلكتروني وكلمة مرورك
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <form onSubmit={handleSubmit} className="space-y-4">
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
                <Button
                  type="submit"
                  className="w-full py-3"
                  disabled={loading}
                >
                  {loading ? "جاري الدخول..." : "تسجيل الدخول"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="pt-6">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="w-full" onClick={handleGoogle}>
                  Google
                </Button>
                <Button variant="outline" className="w-full" onClick={() => {}}>
                  Apple
                </Button>
              </div>
              <p className="text-center text-sm text-muted mt-6">
                ليس لديك حساب؟{" "}
                <Link to="/signup" className="text-primary hover:underline">
                  أنشئ حساباً جديداً
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
