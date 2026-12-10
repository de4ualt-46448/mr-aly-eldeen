import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart3,
  Zap,
  BookOpen,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"

const MOCK_STATS = [
  { label: "الفصول الدراسية", value: "3 فصول", desc: "مفعلة حالياً", icon: LayoutDashboard },
  { label: "الطلاب المسجلين", value: "42 طالب", desc: "في جميع الفصول", icon: Users },
  { label: "المهام النشطة", value: "8 مهام", desc: "قيد التوزيع", icon: ClipboardList },
  { label: "متوسط تقدم الفصل", value: "72%", desc: "نسبة الإكمال الإجمالية", icon: BarChart3 },
]

const MOCK_CLASSES = [
  { name: 'الصف الأول الإعدادي - أ', grade: 'الأول الإعدادي', students: 15, progress: 68, status: 'نشط' },
  { name: 'الصف الثاني الإعدادي - ب', grade: 'الثاني الإعدادي', students: 14, progress: 75, status: 'نشط' },
  { name: 'الصف الثالث الإعدادي - أ', grade: 'الثالث الإعدادي', students: 13, progress: 80, status: 'نشط' },
]

type Stat = {
  label: string
  value: string
  desc: string
  icon: any
}

type ClassRow = {
  name: string
  grade: string
  students: number
  progress: number
  status: string
}

export function TeacherDashboardPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [stats, setStats] = useState<Stat[]>(MOCK_STATS)
  const [recentClasses, setRecentClasses] = useState<ClassRow[]>(MOCK_CLASSES)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return

    let mounted = true

    const fetchData = async () => {
      try {
        setLoading(true)
        const teacherId = user?.id

        if (!teacherId) {
          if (!mounted) return
          setLoading(false)
          return
        }

        // Fetch classes owned by this teacher (rule 7: teacher only sees own classes via teacher_id)
        const { data: classesData, error: classesError } = await supabase
          .from('classes')
          .select('*')
          .eq('teacher_id', teacherId)
          .order('created_at', { ascending: false })

        if (classesError) throw classesError

        const classes = classesData ?? []
        const classIds = classes.map((c: any) => c.id)

        // Fetch enrollments for teacher's classes to count students
        let enrollmentsData: any[] = []
        if (classIds.length > 0) {
          const { data: enrollments, error: enrollmentsError } = await supabase
            .from('enrollments')
            .select('*')
            .in('class_id', classIds)

          if (enrollmentsError) throw enrollmentsError
          enrollmentsData = enrollments ?? []
        }

        const studentsCount = enrollmentsData.length

        // Fetch progress for students in teacher's classes to calculate average progress
        const studentIds = [...new Set(enrollmentsData.map((e: any) => e.student_id))]
        let avgProgress = 0
        const progressByClass: Record<string, { total: number; count: number }> = {}

        if (studentIds.length > 0) {
          const { data: progressData, error: progressError } = await supabase
            .from('progress')
            .select('*')
            .in('student_id', studentIds)

          if (progressError) throw progressError

          const completed = (progressData ?? []).filter((p: any) => p.completed && p.score != null)

          if (completed.length > 0) {
            const totalScore = completed.reduce((sum: number, p: any) => sum + p.score, 0)
            avgProgress = Math.round(totalScore / completed.length)
          }

          // Map progress to classes via enrollments for per-class progress
          const enrollmentsByStudent: Record<string, any[]> = {}
          enrollmentsData.forEach((e: any) => {
            if (!enrollmentsByStudent[e.student_id]) enrollmentsByStudent[e.student_id] = []
            enrollmentsByStudent[e.student_id].push(e)
          })

          completed.forEach((p: any) => {
            (enrollmentsByStudent[p.student_id] || []).forEach((e: any) => {
              if (!progressByClass[e.class_id]) {
                progressByClass[e.class_id] = { total: 0, count: 0 }
              }
              progressByClass[e.class_id].total += p.score
              progressByClass[e.class_id].count += 1
            })
          })
        }

        // Fetch lessons count for "active tasks" stat
        let tasksCount = classes.length
        try {
          const { data: lessonsData, error: lessonsError } = await supabase
            .from('lessons')
            .select('id')
          if (!lessonsError) {
            tasksCount = lessonsData?.length ?? classes.length
          }
        } catch {
          // ignore lessons query errors, use classes count as fallback
        }

        if (!mounted) return

        // Build live stats from Supabase data
        const liveStats: Stat[] = [
          {
            label: "الفصول الدراسية",
            value: `${classes.length} فصول`,
            desc: "مفعلة حالياً",
            icon: LayoutDashboard,
          },
          {
            label: "الطلاب المسجلين",
            value: `${studentsCount} طالب`,
            desc: "في جميع الفصول",
            icon: Users,
          },
          {
            label: "المهام النشطة",
            value: `${tasksCount} مهام`,
            desc: "قيد التوزيع",
            icon: ClipboardList,
          },
          {
            label: "متوسط تقدم الفصل",
            value: `${avgProgress}%`,
            desc: "نسبة الإكمال الإجمالية",
            icon: BarChart3,
          },
        ]

        setStats(liveStats)

        // Build live recent classes from Supabase data
        const liveClasses: ClassRow[] = classes.map((c: any) => {
          const classStudents = enrollmentsData.filter((e: any) => e.class_id === c.id).length
          const classProgress = progressByClass[c.id]
            ? Math.round(progressByClass[c.id].total / progressByClass[c.id].count)
            : 0
          return {
            name: c.name,
            grade: c.grade,
            students: classStudents,
            progress: classProgress,
            status: 'نشط',
          }
        })

        setRecentClasses(liveClasses)
      } catch {
        // Graceful fallback: if Supabase is not configured, table missing, or network error,
        // keep the original mock data so the page never crashes.
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchData()

    return () => {
      mounted = false
    }
  }, [user?.id, authLoading])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-text">لوحة المعلم</h2>
            <p className="text-muted">إدارة الفصول الدراسية ومتابعة تقدم الطلاب</p>
          </div>
          <Button onClick={() => navigate('/teacher/classes')}>
            إدارة الفصول
          </Button>
        </div>
        <div className="text-center py-20 text-muted">جاري تحميل بيانات لوحة المعلم...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">لوحة المعلم</h2>
          <p className="text-muted">إدارة الفصول الدراسية ومتابعة تقدم الطلاب</p>
        </div>
        <Button onClick={() => navigate('/teacher/classes')}>
          إدارة الفصول
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">{s.label}</p>
                  <p className="text-sm text-muted">{s.desc}</p>
                </div>
                <Icon className="h-5 w-5 text-muted" />
              </div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-2xl font-bold text-text">{s.value}</span>
                <span className="text-xs text-muted">{s.desc}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick actions */}
      <div className="bg-surface border border-border rounded-xl p-6 mb-10">
        <h3 className="text-lg font-semibold text-text mb-4">إجراءات سريعة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/teacher/classes/create')}
            className="flex flex-col items-center gap-2"
          >
            <Zap className="h-5 w-5 text-muted" />
            <span className="text-sm font-medium">إنشاء فصل جديد</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/teacher/classes')}
            className="flex flex-col items-center gap-2"
          >
            <Users className="h-5 w-5 text-muted" />
            <span className="text-sm font-medium">عرض جميع الفصول</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/grades')}
            className="flex flex-col items-center gap-2"
          >
            <BookOpen className="h-5 w-5 text-muted" />
            <span className="text-sm font-medium">استعراض الدروس</span>
          </Button>
        </div>
      </div>

      {/* Recent classes */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text mb-4">الفصول الأخيرة</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="pb-3 font-medium">الفصل</th>
                <th className="pb-3 font-medium">المرحلة</th>
                <th className="pb-3 font-medium">عدد الطلاب</th>
                <th className="pb-3 font-medium">متوسط التقدم</th>
                <th className="pb-3 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {recentClasses.map((c) => (
                <tr key={c.name} className="border-b border-border/50 hover:bg-surface/50 transition">
                  <td className="py-3 text-text">{c.name}</td>
                  <td className="py-3 text-muted">{c.grade}</td>
                  <td className="py-3 text-text">{c.students} طالب</td>
                  <td className="py-3 text-text">{c.progress}%</td>
                  <td className="py-3">
                    <span className="px-2 py-1 bg-green-500/10 text-green-400 rounded text-xs border border-green-500/30">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
