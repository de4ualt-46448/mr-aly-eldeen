import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, User } from "lucide-react"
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

export function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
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
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      })
      if (error) throw error
      toast({ title: "تم إنشاء الحساب", description: "مرحباً بك في المنصة." })
      navigate("/dashboard", { replace: true })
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
      <Navbar />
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
              انضم إلىplatform وسجل تقدمك في دروس الرياضيات.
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
