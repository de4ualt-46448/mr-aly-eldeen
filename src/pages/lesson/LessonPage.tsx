import React from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { getLessonsForGrade, getGradeById } from "@/data/lessons"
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

export function LessonPage() {
  const { gradeId } = useParams<{ gradeId: string }>()
  const navigate = useNavigate()
  const grade = getGradeById(gradeId as "1" | "2" | "3")
  const lessons = getLessonsForGrade(gradeId as "1" | "2" | "3")
  const [index, setIndex] = React.useState(0)
  const [selected, setSelected] = React.useState<number | null>(null)
  const [answered, setAnswered] = React.useState(false)

  const lesson = lessons[index]
  const isCorrect = selected !== null ? selected === lesson.mcq.correctAnswer : null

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

  if (!grade || lessons.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <Navbar />
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">الدرس غير موجود</h1>
          <p className="text-muted">لم يتم العثور على دروس لهذا الصف.</p>
          <Button asChild className="mt-4">
            <Link to="/grades">العودة إلى الصفوف</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <Navbar />
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/grades" className="text-sm text-primary hover:underline flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" /> العودة للصفوف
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
              </CardHeader>
              <CardDescription className="text-sm">
                {grade.name} • الرياضيات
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
                    {isCorrect ? "إجابة صحيحة!" : "إجابة غير صحيحة."}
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
                <ChevronLeft className="h-4 w-4 mr-2" /> السابق
              </Button>
              <div className="flex gap-2">
                <Button
                  onClick={handleNext}
                  disabled={!answered}
                  className="px-6"
                >
                  {index === lessons.length - 1 ? "إنهاء" : "التالي"}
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

