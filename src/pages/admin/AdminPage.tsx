import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  LayoutDashboard,
  Users,
  School,
  Plus,
  LogOut,
  BookOpen,
  Play,
  FileText,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import { useToast } from "@/components/ui/toast"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { Level, Course, Lesson } from "@/types"

type Tab =
  | "overview"
  | "add-level"
  | "add-course"
  | "add-lesson"
  | "add-video"
  | "add-homework"
  | "add-exam"
  | "students"

export function AdminPage({ lang }: { lang: Lang }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>("overview")
  const [levels, setLevels] = useState<Level[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const label = (key: string) => t(key as any, lang)

  // Security: Only admin@admin.com can access admin settings
  // This is a defense-in-depth check in addition to the route guard
  if (user?.email !== "admin@admin.com") {
    // Redirect to appropriate home page based on role
    const homePath = user?.role === "teacher" ? "/teacher" : "/dashboard"
    navigate(homePath, { replace: true })
    return null
  }

  // Form states
  const [levelName, setLevelName] = useState("")
  const [courseLevel, setCourseLevel] = useState("")
  const [courseName, setCourseName] = useState("")
  const [courseDesc, setCourseDesc] = useState("")
  const [lessonCourse, setLessonCourse] = useState("")
  const [lessonTitle, setLessonTitle] = useState("")
  const [lessonContent, setLessonContent] = useState("")
  const [videoLesson, setVideoLesson] = useState("")
  const [videoName, setVideoName] = useState("")
  const [videoUrl, setVideoUrl] = useState("")
  const [hwLesson, setHwLesson] = useState("")
  const [hwQuestion, setHwQuestion] = useState("")
  const [hwSheetUrl, setHwSheetUrl] = useState("")
  const [examLesson, setExamLesson] = useState("")
  const [examTitle, setExamTitle] = useState("")
  const [examSheetUrl, setExamSheetUrl] = useState("")

  useEffect(() => {
    let mounted = true
    const loadData = async () => {
      try {
        setLoading(true)
        const [lRes, cRes, leRes, sRes] = await Promise.all([
          supabase.from("levels").select("*").order("order_index", { ascending: true }),
          supabase.from("courses").select("*").order("created_at", { ascending: true }),
          supabase.from("lessons").select("*").order("order_index", { ascending: true }),
          supabase
            .from("profiles")
            .select("id, email, full_name, role, created_at")
            .eq("role", "student")
            .order("created_at", { ascending: false }),
        ])
        if (lRes.error) throw lRes.error
        if (cRes.error) throw cRes.error
        if (leRes.error) throw leRes.error
        if (sRes.error) throw sRes.error
        if (mounted) {
          setLevels(lRes.data ?? [])
          setCourses(cRes.data ?? [])
          setLessons(leRes.data ?? [])
          setStudents(sRes.data ?? [])
        }
      } catch {
        // silent
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadData()
    return () => {
      mounted = false
    }
  }, [lang])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">Loading...</h1>
        </div>
      </div>
    )
  }

  const handleLogout = () => {
    signOut()
    navigate("/login", { replace: true })
  }

  const handleAddLevel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!levelName) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("levels").insert({
        id: levelName.toLowerCase().replace(/\s+/g, ""),
        name_ar: levelName,
        name_en: levelName,
        order_index: levels.length + 1,
      })
      if (error) throw error
      toast({ title: "Level Added", description: levelName })
      setLevelName("")
      const { data } = await supabase
        .from("levels")
        .select("*")
        .order("order_index", { ascending: true })
      setLevels(data ?? [])
    } catch {
      toast({ title: "Failed", description: "Could not add level", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseLevel || !courseName) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("courses").insert({
        level_id: courseLevel,
        name: courseName,
        description: courseDesc || null,
        created_by: user?.id,
      })
      if (error) throw error
      toast({ title: "Course Added", description: courseName })
      setCourseName("")
      setCourseDesc("")
      const { data } = await supabase.from("courses").select("*").order("created_at", { ascending: true })
      setCourses(data ?? [])
    } catch {
      toast({ title: "Failed", description: "Could not add course", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lessonCourse || !lessonTitle) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("lessons").insert({
        id: lessonTitle.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now(),
        course_id: lessonCourse,
        title: lessonTitle,
        content: lessonContent || null,
        order_index: lessons.filter((l) => l.course_id === lessonCourse).length + 1,
      })
      if (error) throw error
      toast({ title: "Lesson Added", description: lessonTitle })
      setLessonTitle("")
      setLessonContent("")
      const { data } = await supabase.from("lessons").select("*").order("order_index", { ascending: true })
      setLessons(data ?? [])
    } catch {
      toast({ title: "Failed", description: "Could not add lesson", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!videoLesson || !videoName || !videoUrl) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("video_categories").insert({
        lesson_id: videoLesson,
        name: videoName,
        video_url: videoUrl,
        order_index: 0,
      })
      if (error) throw error
      toast({ title: "Video Added", description: videoName })
      setVideoName("")
      setVideoUrl("")
    } catch {
      toast({ title: "Failed", description: "Could not add video", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleAddHomework = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!hwLesson || !hwQuestion || !hwSheetUrl) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("homework_questions").insert({
        lesson_id: hwLesson,
        question: hwQuestion,
        google_sheet_url: hwSheetUrl,
        order_index: 0,
      })
      if (error) throw error
      toast({ title: "Homework Added", description: hwQuestion })
      setHwQuestion("")
      setHwSheetUrl("")
    } catch {
      toast({ title: "Failed", description: "Could not add homework", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!examLesson || !examTitle || !examSheetUrl) return
    setFormLoading(true)
    try {
      const { error } = await supabase.from("exams").insert({
        lesson_id: examLesson,
        title: examTitle,
        google_sheet_url: examSheetUrl,
        order_index: 0,
      })
      if (error) throw error
      toast({ title: "Exam Added", description: examTitle })
      setExamTitle("")
      setExamSheetUrl("")
    } catch {
      toast({ title: "Failed", description: "Could not add exam", variant: "destructive" })
    } finally {
      setFormLoading(false)
    }
  }

  const levelOptions = levels.map((l) => ({ value: l.id, label: l.name_en }))
  const courseOptions = courses.map((c) => ({ value: c.id, label: c.name }))
  const lessonOptions = lessons.map((l) => ({ value: l.id, label: l.title }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">{label("admin.title")}</h2>
          <p className="text-muted">{label("admin.subtitle")}</p>
        </div>
        <Button
          variant="destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" /> {label("common.logout")}
        </Button>
      </div>

      {/* Admin tabs */}
      <div className="flex gap-2 mb-8 border-b border-border pb-4">
        {[
          { id: "overview" as Tab, label: "Overview", icon: LayoutDashboard },
          { id: "add-level" as Tab, label: label("admin.add_level"), icon: Plus },
          { id: "add-course" as Tab, label: label("admin.add_course"), icon: School },
          { id: "add-lesson" as Tab, label: label("admin.add_lesson"), icon: BookOpen },
          { id: "add-video" as Tab, label: label("admin.add_video"), icon: Play },
          { id: "add-homework" as Tab, label: label("admin.add_homework"), icon: FileText },
          { id: "add-exam" as Tab, label: label("admin.add_exam"), icon: FileText },
          { id: "students" as Tab, label: label("admin.view_students"), icon: Users },
        ].map((t) => {
          const Icon = t.icon
          return (
            <Button
              key={t.id}
              onClick={() => setTab(t.id)}
              variant={tab === t.id ? "default" : "outline"}
              className="flex items-center gap-2 text-sm"
            >
              <Icon className="h-4 w-4" /> {t.label}
            </Button>
          )
        })}
      </div>

      {tab === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <Card className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">Levels</p>
                </div>
                <School className="h-5 w-5 text-muted" />
              </div>
              <span className="text-2xl font-bold text-text">{levels.length}</span>
            </Card>
            <Card className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">Courses</p>
                </div>
                <BookOpen className="h-5 w-5 text-muted" />
              </div>
              <span className="text-2xl font-bold text-text">{courses.length}</span>
            </Card>
            <Card className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">Lessons</p>
                </div>
                <BookOpen className="h-5 w-5 text-muted" />
              </div>
              <span className="text-2xl font-bold text-text">{lessons.length}</span>
            </Card>
            <Card className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">Students</p>
                </div>
                <Users className="h-5 w-5 text-muted" />
              </div>
              <span className="text-2xl font-bold text-text">{students.length}</span>
            </Card>
          </div>

          <Card className="bg-surface border border-border rounded-xl p-6">
            <CardHeader>
              <CardTitle>{label("admin.account_isolation")}</CardTitle>
              <CardDescription>{label("admin.cannot_see_password")}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="p-4 rounded-lg border border-border bg-background/30">
                  <p className="text-sm text-muted mb-2">{label("admin.howto")}</p>
                  <ul className="text-sm text-text list-disc pl-4 space-y-2">
                    <li>{label("admin.create_admin")}</li>
                    <li>{label("admin.enable_google")}</li>
                    <li>{label("admin.run_schema")}</li>
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-4">
              <Button asChild>
                <Link to="/">{label("admin.back_home")}</Link>
              </Button>
            </CardFooter>
          </Card>
        </>
      )}

      {tab === "add-level" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_level")}</CardTitle>
            <CardDescription>Add a new level (e.g. Middle 1, Senior 1)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddLevel} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-level-name">{label("admin.level_name")}</Label>
                <Input
                  id="admin-level-name"
                  placeholder="e.g. Middle 1"
                  value={levelName}
                  onChange={(e) => setLevelName(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !levelName}>
                  {formLoading ? "Adding..." : "Add Level"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add Course Tab */}
      {tab === "add-course" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_course")}</CardTitle>
            <CardDescription>Add a new course to a level</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddCourse} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-course-level">Level</Label>
                <Select value={courseLevel} onValueChange={(v) => setCourseLevel(v ?? "")} disabled={formLoading}>
                  <SelectTrigger id="admin-course-level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {levelOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-course-name">{label("admin.course_name")}</Label>
                <Input
                  id="admin-course-name"
                  placeholder="e.g. Mathematics"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-course-desc">Description</Label>
                <Input
                  id="admin-course-desc"
                  placeholder="Course description"
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !courseLevel || !courseName}>
                  {formLoading ? "Adding..." : "Add Course"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add Lesson Tab */}
      {tab === "add-lesson" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_lesson")}</CardTitle>
            <CardDescription>Add a new lesson to a course</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddLesson} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-lesson-course">Course</Label>
                <Select value={lessonCourse} onValueChange={(v) => setLessonCourse(v ?? "")} disabled={formLoading}>
                  <SelectTrigger id="admin-lesson-course">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {courseOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-lesson-title">{label("admin.lesson_title")}</Label>
                <Input
                  id="admin-lesson-title"
                  placeholder="e.g. Natural Numbers"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-lesson-content">Content</Label>
                <Input
                  id="admin-lesson-content"
                  placeholder="Lesson explanation..."
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !lessonCourse || !lessonTitle}>
                  {formLoading ? "Adding..." : "Add Lesson"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add Video Tab */}
      {tab === "add-video" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_video")}</CardTitle>
            <CardDescription>Add a video category to a lesson</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVideo} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-video-lesson">Lesson</Label>
                <Select value={videoLesson} onValueChange={(v) => setVideoLesson(v ?? "")} disabled={formLoading}>
                  <SelectTrigger id="admin-video-lesson">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lessonOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-video-name">{label("admin.video_name")}</Label>
                <Input
                  id="admin-video-name"
                  placeholder="e.g. Introduction Video"
                  value={videoName}
                  onChange={(e) => setVideoName(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-video-url">{label("admin.video_url")}</Label>
                <Input
                  id="admin-video-url"
                  placeholder="https://..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !videoLesson || !videoName || !videoUrl}>
                  {formLoading ? "Adding..." : "Add Video"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add Homework Tab */}
      {tab === "add-homework" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_homework")}</CardTitle>
            <CardDescription>Add a homework question with a Google Sheet</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddHomework} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-hw-lesson">Lesson</Label>
                <Select value={hwLesson} onValueChange={(v) => setHwLesson(v ?? "")} disabled={formLoading}>
                  <SelectTrigger id="admin-hw-lesson">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lessonOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-hw-question">{label("admin.homework_question")}</Label>
                <Input
                  id="admin-hw-question"
                  placeholder="e.g. Solve the equation..."
                  value={hwQuestion}
                  onChange={(e) => setHwQuestion(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-hw-sheet">{label("admin.google_sheet_url")}</Label>
                <Input
                  id="admin-hw-sheet"
                  placeholder="Google Sheet URL"
                  value={hwSheetUrl}
                  onChange={(e) => setHwSheetUrl(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !hwLesson || !hwQuestion || !hwSheetUrl}>
                  {formLoading ? "Adding..." : "Add Homework"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add Exam Tab */}
      {tab === "add-exam" && (
        <Card className="max-w-lg mb-8">
          <CardHeader>
            <CardTitle>{label("admin.add_exam")}</CardTitle>
            <CardDescription>Add an exam with a Google Sheet</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddExam} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-exam-lesson">Lesson</Label>
                <Select value={examLesson} onValueChange={(v) => setExamLesson(v ?? "")} disabled={formLoading}>
                  <SelectTrigger id="admin-exam-lesson">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lessonOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-exam-title">{label("admin.exam_title")}</Label>
                <Input
                  id="admin-exam-title"
                  placeholder="e.g. Midterm Exam"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-exam-sheet">{label("admin.google_sheet_url")}</Label>
                <Input
                  id="admin-exam-sheet"
                  placeholder="Google Sheet URL"
                  value={examSheetUrl}
                  onChange={(e) => setExamSheetUrl(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>
              <CardFooter className="pt-4 flex justify-end">
                <Button type="submit" disabled={formLoading || !examLesson || !examTitle || !examSheetUrl}>
                  {formLoading ? "Adding..." : "Add Exam"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Students Tab */}
      {tab === "students" && (
        <Card>
          <CardHeader>
            <CardTitle>{label("admin.student_progress")}</CardTitle>
            <CardDescription>View all students and their progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="pb-3 font-medium">Name</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium">Joined</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-surface/50 transition">
                      <td className="py-3 text-text">{s.full_name}</td>
                      <td className="py-3 text-muted">{s.email}</td>
                      <td className="py-3 text-text">{s.role}</td>
                      <td className="py-3 text-muted">{new Date(s.created_at).toLocaleDateString()}</td>
                      <td className="py-3">
                        <Button size="sm" asChild variant="outline">
                          <Link to={`/students/${s.id}`}>View Progress</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-muted">
                        No students yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
