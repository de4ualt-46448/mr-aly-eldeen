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
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

type Grade = {
  id: string
  name: string
  subject: string
  lessonCount: number
}

export function GradePage({ lang }: { lang: Lang }) {
  const { user } = useAuth()
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true

    const loadGrades = async () => {
      try {
        const role = user?.role
        const teacherId = role === "teacher" ? user?.id : undefined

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

        const accessibleGrades = teacherId
          ? [...new Set((classesData ?? []).map((c: any) => c.grade))]
          : gradeIds

        const supabaseGrades: Grade[] = accessibleGrades
          .filter((g) => (lessonCountByGrade[g] ?? 0) > 0)
          .map((g) => ({
            id: g,
            name: nameByGrade[g] || `Grade ${g}`,
            subject: "Mathematics",
            lessonCount: lessonCountByGrade[g] ?? 0,
          }))

        if (mounted) {
          setGrades(supabaseGrades.length > 0 ? supabaseGrades : [])
          setLoading(false)
        }
      } catch {
        if (mounted) {
          setGrades([])
          setLoading(false)
        }
      }
    }

    loadGrades()
    return () => {
      mounted = false
    }
  }, [user, lang])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("common.loading")}</h1>
          <p className="text-muted">
            {lang === "ar" ? "جاري تحميل الصفوف، يرجى الانتظار." : "Loading grades, please wait."}
          </p>
        </div>
      </div>
    )
  }

  if (grades.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">
            {lang === "ar" ? "لا صفوف متاحة" : "No grades available"}
          </h1>
          <p className="text-muted">
            {lang === "ar"
              ? "لم يتم العثور على صفوف دراسية. يرجى التواصل مع المسؤول."
              : "No grades found. Please contact the administrator."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">{label("grades.title")}</h1>
          <p className="text-muted">{label("grades.subtitle")}</p>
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
              onClick={() => {
                // noop; link handles navigation
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">{grade.name}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {grade.subject} • {grade.lessonCount} {label("stats.lessons")}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-muted text-sm">{label("grades.term")}</p>
              </CardContent>
              <CardFooter className="pt-4">
                <Button asChild className="w-full">
                  <Link to={`/lesson/${grade.id}`}>{label("grades.start_learning")}</Link>
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
