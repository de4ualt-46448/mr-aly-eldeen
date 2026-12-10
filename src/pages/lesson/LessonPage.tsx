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

// ---------------------------------------------------------------------------
// Mock data fallback (mirrors src/data/lessons.ts)
// Used when Supabase is unavailable (not configured, network error,
// table missing, etc.) so the page never crashes.
// ---------------------------------------------------------------------------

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

const MOCK_GRADES: Grade[] = [
  { id: "1", name: "الصف الأول الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "2", name: "الصف الثاني الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "3", name: "الصف الثالث الإعدادي", subject: "الرياضيات", lessonCount: 3 },
]

const MOCK_LESSONS: Lesson[] = [
  // الصف الأول الإعدادي
  {
    id: "g1-l1",
    gradeId: "1",
    title: "الأعداد الطبيعية",
    content: "نتعلم في هذا الدرس مفهوم الأعداد الطبيعية، وكيفية قراءتها وكتابتها، ومقارنتها وترتيبها على خط الأعداد.",
    mcq: {
      question: "أي الأعداد التالية عدد طبيعي؟",
      options: ["-5", "0", "12", "3.5"],
      correctAnswer: 2,
      explanation: "الأعداد الطبيعية تبدأ من 1 فصاعداً، فـ 12 عدد طبيعي.",
    },
  },
  {
    id: "g1-l2",
    gradeId: "1",
    title: "الجمع والطرح على الأعداد الصحيحة",
    content: "نتدرب على عملية الجمع والطرح للأعداد الصحيحة الموجبة والسالبة، واستخدام الخصائص لتبسيط العمليات.",
    mcq: {
      question: "ما نتيجة (-5) + 8؟",
      options: ["-13", "-3", "3", "13"],
      correctAnswer: 2,
      explanation: "عند جمع عددين بعلامتين مختلفتين، نطرح ونأخذ علامة العدد الأكبر، إذن النتيجة 3.",
    },
  },
  {
    id: "g1-l3",
    gradeId: "1",
    title: "المفاهيم الهندسية الأساسية",
    content: "نتعرف على النقطة والخط المستقيم والنصف المستقيم والشعة، وكيفية تسمية الزوايا وقياسها.",
    mcq: {
      question: "كم عدد نقاط نهاية للخط المستقيم؟",
      options: ["لا يوجد", "نقطتان", "نهاية واحدة", "ثلاث"],
      correctAnswer: 0,
      explanation: "الخط المستقيم يمتد في الاتجاهين إلى ما لا نهاية، وليس له نقاط نهاية.",
    },
  },
  // الصف الثاني الإعدادي
  {
    id: "g2-l1",
    gradeId: "2",
    title: "المعادلة الخطية في متغير واحد",
    content: "نتعلم كيفية حل المعادلة الخطية ax + b = 0، وتطبيقها على المسائل التطبيقية.",
    mcq: {
      question: "ما قيمة x في المعادلة 2x - 6 = 0؟",
      options: ["-3", "3", "6", "-6"],
      correctAnswer: 1,
      explanation: "ننقل 6 إلى جهة ثانية ونقسّم على 2: 2x = 6، إذن x = 3.",
    },
  },
  {
    id: "g2-l2",
    gradeId: "2",
    title: "أنواع المضلعات ومجموع الزوايا",
    content: "نتعرف على أنواع المضلعات، ومجموع زواياها الداخلية، والمضلعات المنتظمة.",
    mcq: {
      question: "مجموع زوايا أي مثلث يساوي؟",
      options: ["90°", "180°", "270°", "360°"],
      correctAnswer: 1,
      explanation: "مجموع زوايا أي مثلث من أي نوع يساوي 180 درجة.",
    },
  },
  {
    id: "g2-l3",
    gradeId: "2",
    title: "مساحة الدائرة ومحيطها",
    content: "نتعلم صيغة محيط الدائرة ومساحتها باستخدام باي (π)، ونطبقها على الأشكال المركبة.",
    mcq: {
      question: "ما صيغة مساحة الدائرة؟",
      options: ["2πr", "πr²", "πd", "πr"],
      correctAnswer: 1,
      explanation: "مساحة الدائرة تساوي π مضروباً في مربع النصف القطر r².",
    },
  },
  // الصف الثالث الإعدادي
  {
    id: "g3-l1",
    gradeId: "3",
    title: "الجذور التربيعية",
    content: "نتعرف على الجذر التربيعي، وكيفية تبسيط التجذير، وعمليات الجمع والضرب على الجذور.",
    mcq: {
      question: "ما قيمة √144؟",
      options: ["11", "12", "13", "14"],
      correctAnswer: 1,
      explanation: "لأن 12 × 12 = 144، إذن الجذر التربيعي لـ 144 يساوي 12.",
    },
  },
  {
    id: "g3-l2",
    gradeId: "3",
    title: "الإحصاء والتمثيل البياني",
    content: "نتعلم كيفية تنظيم البيانات في جداول تكرارية، وتمثيلها بالرسم البياني الشريطي والدائري.",
    mcq: {
      question: "أي رسم بياني يظهر أجزاء الكل؟",
      options: ["الشريطي", "الدائري", "الخطّي", "النقطي"],
      correctAnswer: 1,
      explanation: "الرسم البياني الدائري يظهر أجزاء الكل كنسب مئوية.",
    },
  },
  {
    id: "g3-l3",
    gradeId: "3",
    title: "التشابه بين المثلثات",
    content: "نتعلم شروط تشابه المثلثات (ز.ز.ز، ج.ز.ج، ج.ج.ج)، ونستخدمها في حل المسائل الهندسية.",
    mcq: {
      question: "أي شرط يثبت تشابه مثلثين؟",
      options: ["ز.ع.ز", "ز.ز.ز", "ج.ع.ع", "ع.ع.ع"],
      correctAnswer: 1,
      explanation: "شرط ز.ز.ز (زاويتان متطابقتان) يكفي لإثبات تشابه المثلثين.",
    },
  },
]

export function LessonPage() {
  const { gradeId } = useParams<{ gradeId: string }>()
  const navigate = useNavigate()
  const [grade, setGrade] = React.useState<Grade | null>(null)
  const [lessons, setLessons] = React.useState<Lesson[]>([])
  const [loading, setLoading] = React.useState(true)
  const [index, setIndex] = React.useState(0)
  const [selected, setSelected] = React.useState<number | null>(null)
  const [answered, setAnswered] = React.useState(false)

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

        // Try Supabase (graceful fallback if not configured or query fails)
        try {
          const supabaseModule = await import("@/lib/supabase")
          const supabase = supabaseModule.supabase

          // Fetch lessons for this grade from the lessons table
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

          // Fetch grade name from the classes table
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
              subject: "الرياضيات",
              lessonCount: supabaseLessons.length,
            }
          }
        } catch {
          // Supabase unavailable or query failed — fall back to mock data below
        }

        if (!mounted) return

        if (supabaseLessons.length > 0) {
          setGrade(
            supabaseGrade || {
              id: gradeId,
              name: `الصف ${gradeId}`,
              subject: "الرياضيات",
              lessonCount: supabaseLessons.length,
            }
          )
          setLessons(supabaseLessons)
        } else {
          const mockGrade =
            MOCK_GRADES.find((g) => g.id === gradeId) || null
          setGrade(mockGrade)
          setLessons(MOCK_LESSONS.filter((l) => l.gradeId === gradeId))
        }

        setLoading(false)
      } catch {
        if (!mounted) return
        const mockGrade =
          MOCK_GRADES.find((g) => g.id === gradeId) || null
        setGrade(mockGrade)
        setLessons(MOCK_LESSONS.filter((l) => l.gradeId === gradeId))
        setLoading(false)
      }
    }

    fetchData()
    return () => {
      mounted = false
    }
  }, [gradeId])

  // Reset lesson state when the grade changes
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
          <h1 className="text-2xl font-bold text-text mb-2">جاري التحميل...</h1>
          <p className="text-muted">جاري تحميل الدرس، يرجى الانتظار.</p>
        </div>
      </div>
    )
  }

  if (!grade || lessons.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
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
              </div>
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

