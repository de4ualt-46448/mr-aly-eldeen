import React from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  CheckCircle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  BookOpen,
} from "lucide-react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

type Grade = {
  id: string
  name: string
  subject: string
  lessonCount: number
}

type Mcq = {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

type Lesson = {
  id: string
  gradeId: string
  title: string
  content: string
  mcq: Mcq
}

export function LessonPage({ lang }: { lang: Lang }) {
  const { gradeId } = useParams<{ gradeId: string }>()
  const navigate = useNavigate()
  const [grade, setGrade] = React.useState<Grade | null>(null)
  const [lessons, setLessons] = React.useState<Lesson[]>([])
  const [loading, setLoading] = React.useState(true)
  const [index, setIndex] = React.useState(0)
  const [selected, setSelected] = React.useState<number | null>(null)
  const [answered, setAnswered] = React.useState(false)
  const label = (key: string) => t(key as any, lang)

  React.useEffect(() => {
    let mounted = true

    const fetchData = async () => {
      try {
        setLoading(true)

        if (!gradeId) {
          if (mounted) {
            setGrade(null)
            setLessons([])
            setLoading(false)
          }
          return
        }

        let supabaseLessons: Lesson[] = []
        let supabaseGrade: Grade | null = null

        try {
          const supabaseModule = await import("@/lib/supabase")
          const supabase = supabaseModule.supabase

          const { data: lessonsData, error: lessonsError } = await supabase
            .from("lessons")
            .select("*")
            .eq("grade_id", gradeId)
            .order("order_index", { ascending: true })

          if (lessonsError) {
            throw lessonsError
          }

          if (lessonsData && lessonsData.length > 0) {
            supabaseLessons = lessonsData.map((l: any) => ({
              id: l.id,
              gradeId: l.grade_id,
              title: l.title,
              content: l.content,
              mcq:
                l.mcq || {
                  question: "",
                  options: [],
                  correctAnswer: 0,
                  explanation: "",
                },
            }))
          }

          const { data: classesData, error: classesError } = await supabase
            .from("classes")
            .select("name, grade")
            .eq("grade", gradeId)
            .limit(1)

          if (classesError) {
            throw classesError
          }

          if (classesData && classesData.length > 0) {
            supabaseGrade = {
              id: gradeId,
              name: classesData[0].name,
              subject: "Mathematics",
              lessonCount: supabaseLessons.length,
            }
          }
        } catch {
          // Supabase unavailable — no demo fallback content
        }

        if (!mounted) return

        if (supabaseLessons.length > 0) {
          setGrade(
            supabaseGrade || {
              id: gradeId,
              name: `Grade ${gradeId}`,
              subject: "Mathematics",
              lessonCount: supabaseLessons.length,
            }
          )
          setLessons(supabaseLessons)
        } else {
          setGrade(null)
          setLessons([])
        }

        setLoading(false)
      } catch {
        if (!mounted) return
        setGrade(null)
        setLessons([])
        setLoading(false)
      }
    }

    fetchData()
    return () => {
      mounted = false
    }
  }, [gradeId, lang])

  React.useEffect(() => {
    setIndex(0)
    setSelected(null)
    setAnswered(false)
  }, [gradeId])

  const lesson = lessons[index]
  const isCorrect =
    selected !== null ? selected === lesson.mcq.correctAnswer : null

  const handleSelect = (optionIndex: number) => {
    setSelected(optionIndex)
    setAnswered(true)
  }

  const handleNext = () => {
    if (index < lessons.length - 1) {
      setIndex(index + 1)
      setSelected(null)
      setAnswered(false)
    } else {
      navigate("/dashboard")
    }
  }

  const handlePrev = () => {
    if (index > 0) {
      setIndex(index - 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("common.loading")}</h1>
          <p className="text-muted">
            {lang === "ar" ? "جاري تحميل الدرس، يرجى الانتظار." : "Loading lesson, please wait."}
          </p>
        </div>
      </div>
    )
  }

  if (!grade || lessons.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("lesson.lesson_not_found")}</h1>
          <p className="text-muted">{label("lesson.no_lessons")}</p>
          <Button asChild className="mt-4">
            <Link to="/grades">{label("lesson.back_to_grades")}</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/grades" className="text-sm text-primary hover:underline flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" /> {label("lesson.back")}
          </Link>
          <div className="text-sm text-muted">
            {index + 1} / {lessons.length}
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">{lesson.title}</CardTitle>
              </div>
              <CardDescription className="text-sm">
                {grade.name} • {grade.subject}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-muted leading-relaxed mb-6">{lesson.content}</p>

              <div className="space-y-3">
                <p className="font-semibold text-text mb-2">{lesson.mcq.question}</p>
                {lesson.mcq.options.map((option, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelect(i)}
                    disabled={answered}
                    className={cn(
                      "w-full text-right px-4 py-3 rounded-lg border text-sm font-medium transition",
                      answered
                        ? i === lesson.mcq.correctAnswer
                          ? "border-green-500 bg-green-500/10 text-green-400"
                          : i === selected
                            ? "border-red-500 bg-red-500/10 text-red-400"
                            : "border-border text-muted hover:bg-surface/50"
                        : "border-border text-text hover:bg-surface/50 hover:border-primary"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {answered && (
                <div
                  className={cn(
                    "mt-5 rounded-lg p-4 flex items-start gap-3",
                    isCorrect
                      ? "border-green-500/30 bg-green-500/10"
                      : "border-red-500/30 bg-red-500/10"
                  )}
                >
                  {isCorrect ? (
                    <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
                  )}
                  <span className={cn(isCorrect ? "text-green-400" : "text-red-400")}>
                    {isCorrect ? label("lesson.correct") : label("lesson.incorrect")}
                  </span>
                  <span className="block mt-1 text-sm text-muted">
                    {lesson.mcq.explanation}
                  </span>
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-4 flex justify-between items-center">
              <Button
                onClick={handlePrev}
                disabled={index === 0}
                className="hidden sm:flex"
              >
                <ChevronLeft className="h-4 w-4 mr-2" /> {label("lesson.prev")}
              </Button>
              <div className="flex gap-2">
                <Button
                  onClick={handleNext}
                  disabled={!answered}
                  className="px-6"
                >
                  {index === lessons.length - 1 ? label("lesson.finish") : label("lesson.next")}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
              <Button onClick={handlePrev} disabled={index === 0} className="sm:hidden px-3">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
