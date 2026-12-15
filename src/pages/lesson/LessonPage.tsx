import React from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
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
  Play,
  FileText,
  Check,
  ExternalLink,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { Lesson, VideoCategory, HomeworkQuestion, Exam } from "@/types"
import { useToast } from "@/components/ui/toast"

type Course = {
  id: string
  name: string
  description?: string
}

export function LessonPage({ lang }: { lang: Lang }) {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const [course, setCourse] = React.useState<Course | null>(null)
  const [lessons, setLessons] = React.useState<Lesson[]>([])
  const [videos, setVideos] = React.useState<VideoCategory[]>([])
  const [homeworks, setHomeworks] = React.useState<HomeworkQuestion[]>([])
  const [exams, setExams] = React.useState<Exam[]>([])
  const [loading, setLoading] = React.useState(true)
  const [index, setIndex] = React.useState(0)
  const [progress, setProgress] = React.useState<{ status: string; score?: number } | null>(
    null
  )
  const [watchedVideos, setWatchedVideos] = React.useState<Set<string>>(new Set())
  const [doneHomeworks, setDoneHomeworks] = React.useState<Set<string>>(new Set())
  const [doneExams, setDoneExams] = React.useState<Set<string>>(new Set())
  const [selected, setSelected] = React.useState<number | null>(null)
  const [answered, setAnswered] = React.useState(false)
  const label = (key: string) => t(key as any, lang)

  React.useEffect(() => {
    let mounted = true
    const loadData = async () => {
      try {
        setLoading(true)
        if (!courseId) {
          if (mounted) setLoading(false)
          return
        }

        const { data: courseData, error: courseError } = await supabase
          .from("courses")
          .select("id, name, description")
          .eq("id", courseId)
          .single()
        if (courseError) throw courseError
        if (mounted) setCourse(courseData)

        const { data: lessonsData, error: lessonsError } = await supabase
          .from("lessons")
          .select("*")
          .eq("course_id", courseId)
          .order("order_index", { ascending: true })
        if (lessonsError) throw lessonsError
        if (mounted) setLessons(lessonsData ?? [])

        if (user && lessonsData && lessonsData.length > 0) {
          const currentLessonId = lessonsData[index]?.id

          const { data: progressData, error: progressError } = await supabase
            .from("student_progress")
            .select("lesson_id, status, score")
            .eq("student_id", user.id)
          if (!progressError && progressData) {
            const lessonProgress = progressData.find(
              (p: any) => p.lesson_id === currentLessonId
            )
            if (mounted) setProgress(lessonProgress || null)
          }

          const { data: videosData, error: videosError } = await supabase
            .from("video_categories")
            .select("*")
            .eq("lesson_id", currentLessonId)
            .order("order_index", { ascending: true })
          if (!videosError && videosData) {
            if (mounted) setVideos(videosData)
          }

          const { data: hwData, error: hwError } = await supabase
            .from("homework_questions")
            .select("*")
            .eq("lesson_id", currentLessonId)
            .order("order_index", { ascending: true })
          if (!hwError && hwData) {
            if (mounted) setHomeworks(hwData)
          }

          const { data: exData, error: exError } = await supabase
            .from("exams")
            .select("*")
            .eq("lesson_id", currentLessonId)
            .order("order_index", { ascending: true })
          if (!exError && exData) {
            if (mounted) setExams(exData)
          }

          const { data: watchData, error: watchError } = await supabase
            .from("video_watch_log")
            .select("video_category_id")
            .eq("student_id", user.id)
          if (!watchError && watchData) {
            if (mounted)
              setWatchedVideos(new Set(watchData.map((w: any) => w.video_category_id)))
          }

          const { data: hwSubData, error: hwSubError } = await supabase
            .from("homework_submissions")
            .select("homework_question_id")
            .eq("student_id", user.id)
          if (!hwSubError && hwSubData) {
            if (mounted)
              setDoneHomeworks(
                new Set(hwSubData.map((h: any) => h.homework_question_id))
              )
          }

          const { data: exSubData, error: exSubError } = await supabase
            .from("exam_submissions")
            .select("exam_id")
            .eq("student_id", user.id)
          if (!exSubError && exSubData) {
            if (mounted)
              setDoneExams(new Set(exSubData.map((e: any) => e.exam_id)))
          }
        }

        if (mounted) setLoading(false)
      } catch {
        if (mounted) setLoading(false)
      }
    }
    loadData()
    return () => {
      mounted = false
    }
  }, [courseId, user, index, lang])

  const lesson = lessons[index]
  const currentVideos = videos.filter((v) => v.lesson_id === lesson?.id)
  const currentHomeworks = homeworks.filter((h) => h.lesson_id === lesson?.id)
  const currentExams = exams.filter((e) => e.lesson_id === lesson?.id)

  const isCorrect =
    selected !== null && lesson?.mcq ? selected === lesson.mcq.correctAnswer : null

  const isLessonDone =
    progress?.status === "done" &&
    watchedVideos.size >= currentVideos.length &&
    doneHomeworks.size >= currentHomeworks.length &&
    doneExams.size >= currentExams.length

  const handleSelect = (optionIndex: number) => {
    setSelected(optionIndex)
    setAnswered(true)
  }

  const handlePrev = () => {
    if (index > 0) {
      setIndex(index - 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  const handleWatchVideo = async (video: VideoCategory) => {
    if (!user) return
    try {
      const { error } = await supabase.from("video_watch_log").insert({
        student_id: user.id,
        video_category_id: video.id,
      })
      if (error) throw error
      setWatchedVideos((prev) => new Set([...prev, video.id]))
      toast({
        title: label("lesson.video_watched"),
        description: video.name,
      })
    } catch {
      toast({
        title: "Failed",
        description: "Could not mark video as watched",
        variant: "destructive",
      })
    }
  }

  const handleMarkHomeworkDone = async (homework: HomeworkQuestion) => {
    if (!user) return
    try {
      const { error } = await supabase.from("homework_submissions").insert({
        student_id: user.id,
        homework_question_id: homework.id,
      })
      if (error) throw error
      setDoneHomeworks((prev) => new Set([...prev, homework.id]))
      toast({
        title: label("lesson.homework_done"),
        description: homework.question,
      })
    } catch {
      toast({
        title: "Failed",
        description: "Could not mark homework as done",
        variant: "destructive",
      })
    }
  }

  const handleMarkExamDone = async (exam: Exam) => {
    if (!user) return
    try {
      const { error } = await supabase.from("exam_submissions").insert({
        student_id: user.id,
        exam_id: exam.id,
      })
      if (error) throw error
      setDoneExams((prev) => new Set([...prev, exam.id]))
      toast({
        title: label("lesson.exam_done"),
        description: exam.title,
      })
    } catch {
      toast({
        title: "Failed",
        description: "Could not mark exam as done",
        variant: "destructive",
      })
    }
  }

  const handleFinishLesson = async () => {
    if (!user || !lesson) return
    try {
      const { error } = await supabase.from("student_progress").upsert({
        student_id: user.id,
        lesson_id: lesson.id,
        status: "done",
        score: isCorrect ? 100 : 0,
        updated_at: new Date().toISOString(),
      })
      if (error) throw error
      setProgress({ status: "done", score: isCorrect ? 100 : 0 })
      toast({
        title: "Lesson Complete",
        description: "Great job finishing this lesson!",
      })
      if (index < lessons.length - 1) {
        setIndex(index + 1)
        setSelected(null)
        setAnswered(false)
      } else {
        navigate("/dashboard")
      }
    } catch {
      toast({
        title: "Failed",
        description: "Could not save progress",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("common.loading")}</h1>
          <p className="text-muted">Loading lesson, please wait.</p>
        </div>
      </div>
    )
  }

  if (!course || lessons.length === 0 || !lesson) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("lesson.lesson_not_found")}</h1>
          <p className="text-muted">{label("lesson.no_lessons")}</p>
          <Button asChild className="mt-4">
            <Link to="/levels">{label("lesson.back_to_grades")}</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/levels" className="text-sm text-primary hover:underline flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" /> {label("lesson.back")}
          </Link>
          <div className="text-sm text-muted">
            {index + 1} / {lessons.length}
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">{lesson.title}</CardTitle>
              </div>
              <CardDescription className="text-sm">
                {course.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {lesson.content && (
                <p className="text-muted leading-relaxed mb-6">{lesson.content}</p>
              )}

              {/* MCQ Quiz */}
              {lesson.mcq && lesson.mcq.question && lesson.mcq.options.length > 0 && (
                <div className="space-y-3 mb-6">
                  <p className="font-semibold text-text mb-2">{lesson.mcq.question}</p>
                  {lesson.mcq.options.map((option, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelect(i)}
                      disabled={answered}
                      className={`w-full text-right px-4 py-3 rounded-lg border text-sm font-medium transition ${
                        answered
                          ? i === lesson.mcq?.correctAnswer
                            ? "border-green-500 bg-green-500/10 text-green-400"
                            : i === selected
                              ? "border-red-500 bg-red-500/10 text-red-400"
                              : "border-border text-muted hover:bg-surface/50"
                          : "border-border text-text hover:bg-surface/50 hover:border-primary"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                  {answered && (
                    <div
                      className={`mt-5 rounded-lg p-4 flex items-start gap-3 ${
                        isCorrect
                          ? "border-green-500/30 bg-green-500/10"
                          : "border-red-500/30 bg-red-500/10"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
                      )}
                      <span className={isCorrect ? "text-green-400" : "text-red-400"}>
                        {isCorrect ? label("lesson.correct") : label("lesson.incorrect")}
                      </span>
                      <span className="block mt-1 text-sm text-muted">
                        {lesson.mcq.explanation}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Video Categories */}
              {currentVideos.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-text mb-3 flex items-center gap-2">
                    <Play className="h-5 w-5 text-primary" />
                    {label("lesson.video_categories")}
                  </h3>
                  <div className="space-y-2">
                    {currentVideos.map((video) => {
                      const isWatched = watchedVideos.has(video.id)
                      return (
                        <div
                          key={video.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted">{video.order_index + 1}.</span>
                            <span className="text-sm text-text">{video.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isWatched ? (
                              <span className="text-xs font-medium text-green-400 bg-green-500/10 px-2 py-1 rounded">
                                {label("lesson.video_watched")}
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleWatchVideo(video)}
                                disabled={isWatched}
                              >
                                <Play className="h-4 w-4 mr-1" /> {label("lesson.watch_video")}
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Homework */}
              {currentHomeworks.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-text mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    {label("lesson.homework")}
                  </h3>
                  <div className="space-y-2">
                    {currentHomeworks.map((homework) => {
                      const isDone = doneHomeworks.has(homework.id)
                      return (
                        <div
                          key={homework.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted">{homework.order_index + 1}.</span>
                            <span className="text-sm text-text">{homework.question}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isDone ? (
                              <span className="text-xs font-medium text-green-400 bg-green-500/10 px-2 py-1 rounded">
                                {label("lesson.homework_done")}
                              </span>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  asChild
                                >
                                  <a
                                    href={homework.google_sheet_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-primary text-primary text-sm font-medium hover:bg-primary/10"
                                  >
                                    {label("lesson.open_google_sheet")}
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleMarkHomeworkDone(homework)}
                                  disabled={isDone}
                                  variant="outline"
                                >
                                  <Check className="h-4 w-4 mr-1" /> Done
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Exams */}
              {currentExams.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-text mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    {label("lesson.exam")}
                  </h3>
                  <div className="space-y-2">
                    {currentExams.map((exam) => {
                      const isDone = doneExams.has(exam.id)
                      return (
                        <div
                          key={exam.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted">{exam.order_index + 1}.</span>
                            <span className="text-sm text-text">{exam.title}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isDone ? (
                              <span className="text-xs font-medium text-green-400 bg-green-500/10 px-2 py-1 rounded">
                                {label("lesson.exam_done")}
                              </span>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  asChild
                                >
                                  <a
                                    href={exam.google_sheet_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-primary text-primary text-sm font-medium hover:bg-primary/10"
                                  >
                                    {label("lesson.open_google_sheet")}
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleMarkExamDone(exam)}
                                  disabled={isDone}
                                  variant="outline"
                                >
                                  <Check className="h-4 w-4 mr-1" /> Done
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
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
                  onClick={handleFinishLesson}
                  disabled={!isLessonDone && index === lessons.length - 1}
                  className="px-6"
                >
                  {index === lessons.length - 1
                    ? label("lesson.finish")
                    : label("lesson.next")}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
              <Button onClick={handlePrev} disabled={index === 0} className="sm:hidden px-3">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>

          {isLessonDone && index === lessons.length - 1 && (
            <div className="mt-6 p-4 rounded-xl border border-green-500/30 bg-green-500/10 text-green-400 flex items-center gap-3">
              <CheckCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm font-medium">
                All content in this lesson is complete!
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
