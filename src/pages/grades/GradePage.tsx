import { Link } from "react-router-dom"
import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import { useEffect, useState } from "react"

type Grade = {
  id: string
  name: string
  subject: string
  lessonCount: number
}

// ---------------------------------------------------------------------------
// Mock data fallback (mirrors src/data/lessons.ts)
// Used when Supabase is unavailable (not configured, network error,
// table missing, etc.) so the page never crashes.
// ---------------------------------------------------------------------------
const MOCK_GRADES: Grade[] = [
  { id: "1", name: "الصف الأول الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "2", name: "الصف الثاني الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "3", name: "الصف الثالث الإعدادي", subject: "الرياضيات", lessonCount: 3 },
]

export function GradePage() {
  const { user } = useAuth()
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const loadGrades = async () => {
      try {
        const role = user?.role
        // Teachers only see their own classes (defense-in-depth; RLS also
        // enforces this server-side on the classes table via teacher_id).
        const teacherId = role === "teacher" ? user?.id : undefined

        // Source of truth for grade levels + lesson counts: the lessons table.
        const { data: lessonsData, error: lessonsError } = await supabase
          .from("lessons")
          .select("grade_id")

        if (lessonsError) {
          throw lessonsError
        }

        const lessonCountByGrade: Record<string, number> = {}
        ;(lessonsData ?? []).forEach((l: any) => {
          lessonCountByGrade[l.grade_id] =
            (lessonCountByGrade[l.grade_id] ?? 0) + 1
        })

        const gradeIds = Object.keys(lessonCountByGrade)

        // Fetch classes for display names + role-based filtering.
        let classQuery = supabase.from("classes").select("name, grade")
        if (teacherId) {
          classQuery = classQuery.eq("teacher_id", teacherId)
        }
        const { data: classesData, error: classesError } = await classQuery

        if (classesError) {
          throw classesError
        }

        const nameByGrade: Record<string, string> = {}
        ;(classesData ?? []).forEach((c: any) => {
          if (!nameByGrade[c.grade]) {
            nameByGrade[c.grade] = c.name
          }
        })

        // Teachers only see grades they teach; everyone else sees all grades.
        const accessibleGrades = teacherId
          ? [...new Set((classesData ?? []).map((c: any) => c.grade))]
          : gradeIds

        const supabaseGrades: Grade[] = accessibleGrades
          .filter((g) => (lessonCountByGrade[g] ?? 0) > 0)
          .map((g) => ({
            id: g,
            name: nameByGrade[g] || `الصف ${g}`,
            subject: "الرياضيات",
            lessonCount: lessonCountByGrade[g] ?? 0,
          }))

        if (mounted) {
          setGrades(supabaseGrades.length > 0 ? supabaseGrades : MOCK_GRADES)
          setLoading(false)
        }
      } catch {
        // Graceful fallback: Supabase not configured, table missing,
        // network error, or RLS denial — keep the original mock data so
        // the page never crashes.
        if (mounted) {
          setGrades(MOCK_GRADES)
          setLoading(false)
        }
      }
    }

    loadGrades()
    return () => {
      mounted = false
    }
  }, [user])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">جاري التحميل...</h1>
          <p className="text-muted">جاري تحميل الصفوف، يرجى الانتظار.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">اختر صفك الدراسي</h1>
          <p className="text-muted">
            اختر الصف الذي تدرس فيه لبدء استعراض الدروس والاختبارات.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {grades.map((grade) => {
          const Icon =
            grade.id === "1" ? BookOpen : grade.id === "2" ? GraduationCap : ShieldCheck
          return (
            <Card
              key={grade.id}
              className="cursor-pointer hover:border-primary transition group"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">{grade.name}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {grade.subject} • {grade.lessonCount} درس
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-muted text-sm">
                  الفصل الدراسي: الأول
                </p>
              </CardContent>
              <CardFooter className="pt-4">
                <Button asChild className="w-full">
                  <Link to={`/lesson/${grade.id}`}>ابدأ التعلم</Link>
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
