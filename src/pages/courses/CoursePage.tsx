import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { BookOpen } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { Course } from "@/types"

export function CoursePage({ lang }: { lang: Lang }) {
  const { levelId } = useParams<{ levelId: string }>()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true
    const loadCourses = async () => {
      try {
        if (!levelId) {
          if (mounted) setLoading(false)
          return
        }
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .eq("level_id", levelId)
          .order("created_at", { ascending: true })
        if (error) throw error
        if (mounted) setCourses(data ?? [])
      } catch {
        if (mounted) setCourses([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadCourses()
    return () => {
      mounted = false
    }
  }, [levelId, lang])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("common.loading")}</h1>
          <p className="text-muted">Loading courses, please wait.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <Link to="/levels" className="text-sm text-primary hover:underline flex items-center gap-2">
            <span className="h-4 w-4">←</span> {label("lesson.back")}
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-bold text-text mb-1">{label("courses.title")}</h1>
            <p className="text-muted">{label("courses.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.length > 0 ? (
            courses.map((course) => (
              <Card key={course.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <CardTitle className="text-xl">{course.name}</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    {course.description || ""}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted text-sm">
                    {label("courses.choose_course")}
                  </p>
                </CardContent>
                <CardFooter className="pt-4">
                  <Button asChild className="w-full">
                    <Link to={`/lesson/${course.id}`}>{label("courses.choose_course")}</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-muted">
              {label("courses.no_courses")}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
