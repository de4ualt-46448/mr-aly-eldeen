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
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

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

export function DashboardPage({ lang }: { lang: Lang }) {
  const [stats, setStats] = useState<StatItem[]>([])
  const [upcoming, setUpcoming] = useState<UpcomingLesson>({
    title: "",
    grade: "",
    desc: "",
  })
  const [activities, setActivities] = useState<Activity[]>([])
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (mounted && (userError || !user)) {
          return
        }

        const userId = user!.id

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
      } catch {
        if (mounted) {
          setStats([])
          setUpcoming({ title: "", grade: "", desc: "" })
          setActivities([])
        }
      }
    }

    loadDashboard()
    return () => {
      mounted = false
    }
  }, [lang])

  async function loadStudentDashboard(userId: string, mounted: boolean) {
    const { data: progress } = await supabase
      .from("progress")
      .select("lesson_id, completed, score, updated_at")
      .eq("student_id", userId)
      .order("updated_at", { ascending: false })

    const completed = (progress || []).filter((p) => p.completed)
    const completedCount = completed.length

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

    const completedIds = new Set(completed.map((p) => p.lesson_id))
    const nextLesson = lessons ? lessons.find((l) => !completedIds.has(l.id)) : undefined

    const { data: certificates } = await supabase
      .from("certificates")
      .select("id, title")
      .eq("student_id", userId)

    const lessonById = new Map((lessons || []).map((l) => [l.id, l.title]))
    const activityItems: Activity[] = completed.slice(0, 5).map((p) => ({
      time: timeAgo(p.updated_at),
      action: label("dashboard.recent_activity").split(" ")[0],
      target: lessonById.get(p.lesson_id) || "Lesson",
      status: "completed",
    }))

    if (!mounted) return

    setStats([
      { label: label("stats.students"), value: `${completedCount} ساعة`, desc: "This week", icon: Clock },
      {
        label: label("stats.lessons"),
        value: `${completedCount} / ${totalLessons}`,
        desc: `Completion ${completionRate}%`,
        icon: BookOpen,
      },
      {
        label: "GPA",
        value: `${avgScore}%`,
        desc: completed.length > 0 ? "Your average" : "No grades yet",
        icon: TrendingUp,
      },
      {
        label: "Certificates",
        value: `${(certificates || []).length}`,
        desc: "Earned",
        icon: Award,
      },
    ])
    setUpcoming(nextLesson
      ? {
          title: nextLesson.title,
          grade: `Grade ${nextLesson.grade_id}`,
          desc: "Next lesson in your learning path",
        }
      : { title: "", grade: "", desc: "" })
    setActivities(activityItems.length > 0 ? activityItems : [])
  }

  async function loadTeacherDashboard(userId: string, mounted: boolean) {
    const { data: classes } = await supabase
      .from("classes")
      .select("id, name, grade, teacher_id, created_at")
      .eq("teacher_id", userId)
      .order("created_at", { ascending: false })

    if (!mounted) return

    const classCount = classes ? classes.length : 0
    setStats([
      { label: "Classes", value: `${classCount}`, desc: "Your classes", icon: Clock },
      { label: "Lessons", value: "—", desc: "Teacher dashboard", icon: BookOpen },
      { label: "GPA", value: "—", desc: "Teacher dashboard", icon: TrendingUp },
      { label: "Certificates", value: "—", desc: "Teacher dashboard", icon: Award },
    ])
    setUpcoming({ title: "", grade: "", desc: "" })
    setActivities([])
  }

  async function loadAdminDashboard(mounted: boolean) {
    const { data: profiles } = await supabase.from("profiles").select("id, role")

    if (!mounted) return

    const total = profiles ? profiles.length : 0
    setStats([
      { label: "Total Accounts", value: String(total), desc: "All users", icon: Clock },
      { label: "Lessons", value: "—", desc: "Admin dashboard", icon: BookOpen },
      { label: "GPA", value: "—", desc: "Admin dashboard", icon: TrendingUp },
      { label: "Certificates", value: "—", desc: "Admin dashboard", icon: Award },
    ])
    setUpcoming({ title: "", grade: "", desc: "" })
    setActivities([])
  }

  function timeAgo(iso: string | null): string {
    if (!iso) return lang === "ar" ? "منذ فترة" : "Sometime ago"
    const d = new Date(iso)
    const now = new Date()
    const diffMins = Math.floor((now.getTime() - d.getTime()) / 60000)
    if (diffMins < 60) return lang === "ar" ? `منذ ${diffMins} دقيقة` : `${diffMins} min ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return lang === "ar" ? `منذ ${diffHours} ساعة` : `${diffHours} hrs ago`
    const diffDays = Math.floor(diffHours / 24)
    return lang === "ar" ? `منذ ${diffDays} أيام` : `${diffDays} days ago`
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">{label("dashboard.title")}</h1>
          <p className="text-muted">{label("dashboard.subtitle")}</p>
        </div>
        <Button asChild className="px-4 py-2">
          <Link to="/certificates">{label("dashboard.view_certificates")}</Link>
        </Button>
      </div>

      {stats.length > 0 && (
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
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {upcoming.title && (
          <Card className="lg:col-span-2 border border-border rounded-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-bold text-text mb-1">{label("dashboard.upcoming_lesson")}</h2>
                <p className="text-sm text-muted">{upcoming.grade}</p>
              </div>
              <Button asChild>
                <Link to="/lesson/3">
                  {label("dashboard.next_lesson")} <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="text-text font-semibold text-lg mb-4">{upcoming.title}</p>
            <p className="text-muted text-sm">{upcoming.desc}</p>
          </Card>
        )}

        <Card className="border border-border rounded-xl p-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{label("dashboard.quick_actions")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button asChild className="w-full">
                <Link to="/grades">{label("dashboard.start_lesson")}</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/teacher">{label("dashboard.teacher_dashboard")}</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/certificates">{label("dashboard.my_certificates")}</Link>
              </Button>
              <Button variant="ghost" asChild className="w-full">
                <Link to="/grades">{label("dashboard.all_lessons")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <Card className="border border-border rounded-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">{label("dashboard.recent_activity")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="pb-3 font-medium">Time</th>
                    <th className="pb-3 font-medium">Action</th>
                    <th className="pb-3 font-medium">Target</th>
                    <th className="pb-3 font-medium">Status</th>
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
                          className={`px-2 py-1 rounded text-xs border font-medium border-green-500/30 bg-green-500/10 text-green-400`}
                        >
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                  {activities.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-muted">
                        {lang === "ar" ? "لا نشاط بعد." : "No activity yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
