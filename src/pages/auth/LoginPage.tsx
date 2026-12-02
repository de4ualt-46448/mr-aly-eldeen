import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock } from "lucide-react"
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

export function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      toast({ title: "تم تسجيل الدخول", description: "مرحباً بك مرة أخرى." })
      navigate("/dashboard", { replace: true })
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
                <Button variant="outline" className="w-full" onClick={() => {}}>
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
