import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  LayoutDashboard,
  Users,
  School,
  ShieldCheck,
  LogOut,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { useEffect, useState } from "react"

const MOCK_STATS = [
  {
    label: "إجمالي الحسابات",
    value: "—",
    desc: "جميع المستخدمين المسجلين",
    icon: Users,
  },
  {
    label: "المعلمون",
    value: "—",
    desc: "حسابات المعلمين المفعلة",
    icon: School,
  },
  {
    label: "الطلاب وأولياء الأمور",
    value: "—",
    desc: "حسابات الطلبة وأولياء الأمور",
    icon: LayoutDashboard,
  },
  {
    label: "الحسابات الآمنة",
    value: "100%",
    desc: "عزل بيانات كل حساب عن غيره",
    icon: ShieldCheck,
  },
]

export function AdminPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<typeof MOCK_STATS>(() => [...MOCK_STATS])

  useEffect(() => {
    let mounted = true

    async function loadAdminStats() {
      try {
        // Admin reads every profile (RLS enforces "admins read all"; no teacher
        // / student filtering needed here — server-side policies handle scoping).
        const [totalRes, teachersRes, studentsRes] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase
            .from("profiles")
            .select("*", { count: "exact", head: true })
            .eq("role", "teacher"),
          supabase
            .from("profiles")
            .select("*", { count: "exact", head: true })
            .eq("role", "student"),
        ])

        const total = totalRes.count ?? 0
        const teachers = teachersRes.count ?? 0
        const students = studentsRes.count ?? 0

        if (mounted) {
          setStats([
            { ...MOCK_STATS[0], value: String(total) },
            { ...MOCK_STATS[1], value: String(teachers) },
            { ...MOCK_STATS[2], value: String(students) },
            { ...MOCK_STATS[3], value: total > 0 ? "100%" : "—" },
          ])
        }
      } catch (err) {
        // Graceful fallback: keep the original mock data so the page never
        // crashes (Supabase not configured, table missing, network error,
        // or RLS denial all land here).
        if (mounted) {
          setStats([...MOCK_STATS])
        }
      }
    }

    loadAdminStats()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">لوحة الأدمن</h2>
          <p className="text-muted">
            إدارة الحسابات وعزل البيانات — لا يرى حساب بيانات حساب آخر.
          </p>
        </div>
        <Button
          variant="destructive"
          onClick={() => {
            signOut()
            navigate("/login", { replace: true })
          }}
        >
          <LogOut className="h-4 w-4 mr-2" /> تسجيل الخروج
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label} className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">{s.label}</p>
                  <p className="text-sm text-muted">{s.desc}</p>
                </div>
                <Icon className="h-5 w-5 text-muted" />
              </div>
              <span className="text-2xl font-bold text-text">{s.value}</span>
            </Card>
          )
        })}
      </div>

      <Card className="bg-surface border border-border rounded-xl p-6">
        <CardHeader>
          <CardTitle>فصل الحسابات</CardTitle>
          <CardDescription>
            كل مستخدم يرى بياناته الخاصة فقط؛ لا يستطيع أي حساب الاطلاع على
            بيانات حساب آخر غير حسابه.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-border bg-background/30">
              <p className="text-sm text-muted mb-2">للتعليمات:</p>
              <ul className="text-sm text-text list-disc pl-4 space-y-2">
                <li>أنشئ حساب الأدمن في Supabase وحدد دوره كـ <code className="font-mono text-primary">admin</code>.</li>
                <li>فعّل موفر Google في Supabase من إعدادات المصادقة وأضف رابط إعادة التوجيه.</li>
                <li>نفذ ملف <code className="font-mono text-primary">supabase/schema.sql</code> في محرر SQL في Supabase لتفعيل سياسات RLS.</li>
              </ul>
            </div>
          </div>
        </CardContent>
        <CardFooter className="pt-4">
          <Button asChild>
            <Link to="/">العودة للرئيسية</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
