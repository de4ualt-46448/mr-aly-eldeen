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
  BookOpen,
  TrendingUp,
  Play,
  FileText,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

export function DashboardPage({ lang }: { lang: Lang }) {
  const { user } = useAuth()
  const [stats, setStats] = useState<{ label: string; value: string; desc: string; icon: any }[]>([])
  const [activities, setActivities] = useState<{ time: string; action: string; target: string; status: string }[]>([])
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true
    async function loadDashboard() {
      try {
        if (!user) return

        const userId = user.id

        const [progressRes, watchRes, hwRes, exRes, lessonsRes] = await Promise.all([
          supabase.from("student_progress").select("lesson_id, status, score, updated_at").eq("student_id", userId).order("updated_at", { ascending: false }),
          supabase.from("video_watch_log").select("video_category_id, watched_at").eq("student_id", userId).order("watched_at", { ascending: false }),
          supabase.from("homework_submissions").select("homework_question_id, submitted_at").eq("student_id", userId).order("submitted_at", { ascending: false }),
          supabase.from("exam_submissions").select("exam_id, submitted_at").eq("student_id", userId).order("submitted_at", { ascending: false }),
          supabase.from("lessons").select("id, title").order("order_index", { ascending: true }),
        ])

        if (!mounted) return

        const progress = progressRes.data ?? []
        const completed = progress.filter((p) => p.status === "done")
        const completedCount = completed.length
        const totalLessons = lessonsRes.data ? lessonsRes.data.length : 0
        const avgScore =
          completed.length > 0
            ? Math.round(completed.reduce((sum, p) => sum + (p.score || 0), 0) / completed.length)
            : 0

        const videoCount = watchRes.data ? watchRes.data.length : 0
        const hwCount = hwRes.data ? hwRes.data.length : 0
        const exCount = exRes.data ? exRes.data.length : 0

        const lessonById = new Map((lessonsRes.data ?? []).map((l: any) => [l.id, l.title]))
        const activityItems = completed.slice(0, 5).map((p: any) => ({
          time: timeAgo(p.updated_at),
          action: "Lesson Completed",
          target: lessonById.get(p.lesson_id) || "Lesson",
          status: "completed",
        }))

        setStats([
          { label: label("dashboard.lessons_done"), value: `${completedCount} / ${totalLessons}`, desc: "Lessons completed", icon: BookOpen },
          { label: label("dashboard.videos_watched"), value: `${videoCount}`, desc: "Videos watched", icon: Play },
          { label: label("dashboard.homework_done"), value: `${hwCount}`, desc: "Homework submitted", icon: FileText },
          { label: label("dashboard.exams_done"), value: `${exCount}`, desc: "Exams completed", icon: FileText },
          { label: "GPA", value: `${avgScore}%`, desc: completed.length > 0 ? "Your average" : "No grades yet", icon: TrendingUp },
        ])
        setActivities(activityItems.length > 0 ? activityItems : [])
      } catch {
        if (mounted) {
          setStats([])
          setActivities([])
        }
      }
    }

    loadDashboard()
    return () => {
      mounted = false
    }
  }, [user, lang])

  function timeAgo(iso: string | null): string {
    if (!iso) return "Sometime ago"
    const d = new Date(iso)
    const now = new Date()
    const diffMins = Math.floor((now.getTime() - d.getTime()) / 60000)
    if (diffMins < 60) return `${diffMins} min ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours} hrs ago`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays} days ago`
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">{label("dashboard.title")}</h1>
          <p className="text-muted">{label("dashboard.subtitle")}</p>
        </div>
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
        <Card className="border border-border rounded-xl p-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{label("dashboard.quick_actions")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button asChild className="w-full">
                <Link to="/levels">{label("dashboard.start_lesson")}</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/levels">{label("dashboard.all_lessons")}</Link>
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
                        <span className="px-2 py-1 rounded text-xs border font-medium border-green-500/30 bg-green-500/10 text-green-400">
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                  {activities.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-muted">
                        {label("dashboard.no_activity")}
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
