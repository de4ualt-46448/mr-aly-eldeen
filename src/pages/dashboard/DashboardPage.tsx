import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Clock,
  BookOpen,
  TrendingUp,
  Award,
  ChevronRight,
} from "lucide-react"
import { supabase } from "@/lib/supabase"

// ---------------------------------------------------------------------------
// Mock fallback data — used when Supabase is not configured, a table is
// missing, the network is down, or any query fails. The page never crashes.
// ---------------------------------------------------------------------------

const MOCK_STATS = [
  { label: "ساعات الدراسة", value: "12 ساعة", desc: "هذا الأسبوع", icon: Clock },
  { label: "الدروس المنجزة", value: "5 / 9", desc: "معدل الإكمال 55%", icon: BookOpen },
  { label: "المتوسط التراكمي", value: "78%", desc: "تحسن بنسبة 12%", icon: TrendingUp },
  { label: "الشهادات", value: "شهادتان", desc: "مستحقة", icon: Award },
]

const MOCK_UPCOMING = {
  title: "الجذور التربيعية",
  grade: "الصف الثالث الإعدادي",
  desc: "الدرس التالي في مسارك التعليمي",
}

const MOCK_ACTIVITIES = [
  { time: "منذ ساعتين", action: "أكملت درساً", target: "المعادلة الخطية", status: "منجز" },
  { time: "منذ 5 ساعات", action: "أجريت اختباراً", target: "أنواع المضلعات", status: "ناجح" },
  { time: "الأمس", action: "حصلت على شهادة", target: "الأعداد الطبيعية", status: "مستحق" },
]

type Role = "student" | "teacher" | "admin"

interface StatItem {
  label: string
  value: string
  desc: string
  icon: any
}

interface UpcomingLesson {
  title: string
  grade: string
  desc: string
}

interface Activity {
  time: string
  action: string
  target: string
  status: string
}

export function DashboardPage() {
  const [stats, setStats] = useState<StatItem[]>(() => [...MOCK_STATS])
  const [upcoming, setUpcoming] = useState<UpcomingLesson>(() => MOCK_UPCOMING)
  const [activities, setActivities] = useState<Activity[]>(() => [...MOCK_ACTIVITIES])

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (mounted && (userError || !user)) {
          // Not authenticated — keep the mock data so the page never crashes.
          return
        }

        const userId = user!.id

        // Role determines how queries are scoped. RLS enforces the same scoping
        // server-side (students see own data, teachers see own classes, admins
        // see everything); we mirror that here so the right rows are requested.
        let role: Role = "student"
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .single()
        if (profile?.role) {
          role = profile.role as Role
        }

        if (role === "teacher") {
          await loadTeacherDashboard(userId, mounted)
        } else if (role === "admin") {
          await loadAdminDashboard(mounted)
        } else {
          await loadStudentDashboard(userId, mounted)
        }
      } catch (err) {
        // Supabase not configured, table missing, network error, or RLS denial:
        // keep the original mock data so the page never crashes.
        if (mounted) {
          setStats([...MOCK_STATS])
          setUpcoming(MOCK_UPCOMING)
          setActivities([...MOCK_ACTIVITIES])
        }
      }
    }

    loadDashboard()
    return () => {
      mounted = false
    }
  }, [])

  // ----- Student: own enrolments, progress, certificates (scoped by student_id) -----
  async function loadStudentDashboard(userId: string, mounted: boolean) {
    // Progress for this student (students read own progress).
    const { data: progress } = await supabase
      .from("progress")
      .select("lesson_id, completed, score, updated_at")
      .eq("student_id", userId)
      .order("updated_at", { ascending: false })

    const completed = (progress || []).filter((p) => p.completed)
    const completedCount = completed.length

    // Lessons — all authenticated users can read.
    const { data: lessons } = await supabase
      .from("lessons")
      .select("id, title, grade_id, order_index")
      .order("order_index", { ascending: true })

    const totalLessons = lessons ? lessons.length : 0
    const completionRate = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
    const avgScore =
      completed.length > 0
        ? Math.round(completed.reduce((sum, p) => sum + (p.score || 0), 0) / completed.length)
        : 0

    // Upcoming lesson = first lesson not yet completed.
    const completedIds = new Set(completed.map((p) => p.lesson_id))
    const nextLesson = lessons ? lessons.find((l) => !completedIds.has(l.id)) : undefined

    // Certificates for this student (students read own certificates).
    const { data: certificates } = await supabase
      .from("certificates")
      .select("id, title")
      .eq("student_id", userId)

    // Recent activity built from completed progress.
    const lessonById = new Map((lessons || []).map((l) => [l.id, l.title]))
    const activityItems: Activity[] = completed.slice(0, 5).map((p) => ({
      time: timeAgo(p.updated_at),
      action: "أكملت درساً",
      target: lessonById.get(p.lesson_id) || "درس",
      status: "منجز",
    }))

    if (!mounted) return

    setStats([
      { label: "ساعات الدراسة", value: `${completedCount} ساعة`, desc: "هذا الأسبوع", icon: Clock },
      {
        label: "الدروس المنجزة",
        value: `${completedCount} / ${totalLessons}`,
        desc: `معدل الإكمال ${completionRate}%`,
        icon: BookOpen,
      },
      {
        label: "المتوسط التراكمي",
        value: `${avgScore}%`,
        desc: completed.length > 0 ? "متوسط درجاتك" : "لا درجات بعد",
        icon: TrendingUp,
      },
      {
        label: "الشهادات",
        value: `${(certificates || []).length} شهادة`,
        desc: "مستحقة",
        icon: Award,
      },
    ])
    setUpcoming(nextLesson
      ? {
          title: nextLesson.title,
          grade: `الصف ${nextLesson.grade_id}`,
          desc: "الدرس التالي في مسارك التعليمي",
        }
      : MOCK_UPCOMING)
    setActivities(activityItems.length > 0 ? activityItems : [])
  }

  // ----- Teacher: own classes only, filtered via teacher_id -----
  async function loadTeacherDashboard(userId: string, mounted: boolean) {
    const { data: classes } = await supabase
      .from("classes")
      .select("id, name, grade, teacher_id, created_at")
      .eq("teacher_id", userId)
      .order("created_at", { ascending: false })

    if (!mounted) return

    const classCount = classes ? classes.length : 0
    setStats([
      { label: "الفصول التي تدرّسها", value: `${classCount} فصل`, desc: "فصولك الخاصة", icon: Clock },
      { label: "الدروس المنجزة", value: "—", desc: "راجع لوحة المعلم", icon: BookOpen },
      { label: "المتوسط التراكمي", value: "—", desc: "راجع لوحة المعلم", icon: TrendingUp },
      { label: "الشهادات", value: "—", desc: "راجع لوحة المعلم", icon: Award },
    ])
    setUpcoming(MOCK_UPCOMING)
    setActivities([])
  }

  // ----- Admin: read all (no client-side filtering; RLS scopes server-side) -----
  async function loadAdminDashboard(mounted: boolean) {
    const { data: profiles } = await supabase.from("profiles").select("id, role")

    if (!mounted) return

    const total = profiles ? profiles.length : 0
    setStats([
      { label: "إجمالي الحسابات", value: String(total), desc: "جميع المستخدمين", icon: Clock },
      { label: "الدروس المنجزة", value: "—", desc: "راجع لوحة الأدمن", icon: BookOpen },
      { label: "المتوسط التراكمي", value: "—", desc: "راجع لوحة الأدمن", icon: TrendingUp },
      { label: "الشهادات", value: "—", desc: "راجع لوحة الأدمن", icon: Award },
    ])
    setUpcoming(MOCK_UPCOMING)
    setActivities([])
  }

  function timeAgo(iso: string | null): string {
    if (!iso) return "منذ فترة"
    const d = new Date(iso)
    const now = new Date()
    const diffMins = Math.floor((now.getTime() - d.getTime()) / 60000)
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `منذ ${diffHours} ساعة`
    const diffDays = Math.floor(diffHours / 24)
    return `منذ ${diffDays} أيام`
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">لوحة الطالب</h1>
          <p className="text-muted">إحصائياتك الشخصية وتقدمك الدراسي</p>
        </div>
        <Button asChild className="px-4 py-2">
          <Link to="/certificates">عرض الشهادات</Link>
        </Button>
      </div>

      {/* Stats cards */}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming lesson */}
        <Card className="lg:col-span-2 border border-border rounded-xl p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-lg font-bold text-text mb-1">الدرس القادم</h2>
              <p className="text-sm text-muted">{upcoming.grade}</p>
            </div>
            <Button asChild>
              <Link to="/lesson/3">
                ابدأ الدرس <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <p className="text-text font-semibold text-lg mb-4">{upcoming.title}</p>
          <p className="text-muted text-sm">{upcoming.desc}</p>
        </Card>

        {/* Quick actions */}
        <Card className="border border-border rounded-xl p-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button asChild className="w-full text-right">
                <Link to="/grades">ابدأ درساً</Link>
              </Button>
              <Button variant="outline" asChild className="w-full text-right">
                <Link to="/teacher">لوحة المعلم</Link>
              </Button>
              <Button variant="outline" asChild className="w-full text-right">
                <Link to="/certificates">شهاداتي</Link>
              </Button>
              <Button variant="ghost" asChild className="w-full text-right">
                <Link to="/grades">جميع الدروس</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <div className="mt-10">
        <Card className="border border-border rounded-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">النشاط الأخير</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="pb-3 font-medium">الوقت</th>
                    <th className="pb-3 font-medium">الإجراء</th>
                    <th className="pb-3 font-medium">الهدف</th>
                    <th className="pb-3 font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((a, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-surface/50 transition">
                      <td className="py-3 text-muted">{a.time}</td>
                      <td className="py-3 text-text">{a.action}</td>
                      <td className="py-3 text-text">{a.target}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs border font-medium ${
                            a.status === "منجز"
                              ? "border-green-500/30 bg-green-500/10 text-green-400"
                              : a.status === "ناجح"
                                ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {activities.length === 0 && (
              <div className="py-8 text-center text-muted">لا نشاط بعد.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
