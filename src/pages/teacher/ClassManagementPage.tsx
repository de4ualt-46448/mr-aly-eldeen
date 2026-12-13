import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import type { Lang } from "@/lib/i18n"

type ClassRow = {
  id: string | number
  name: string
  grade: string
  students: number
  progress: number
}

export function ClassManagementPage({ lang }: { lang: Lang }) {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [creating, setCreating] = useState(false)
  const [className, setClassName] = useState("")
  const [grade, setGrade] = useState("")
  const [classes, setClasses] = useState<ClassRow[]>([])

  useEffect(() => {
    if (authLoading) return

    let mounted = true

    const fetchClasses = async () => {
      try {
        const teacherId = user?.id

        let query = supabase.from("classes").select("*").order("created_at", { ascending: false })
        if (teacherId) {
          query = query.eq("teacher_id", teacherId)
        }

        const { data, error } = await query
        if (error) throw error

        if (!mounted) return

        setClasses(
          (data ?? []).map((c: any) => ({
            id: c.id,
            name: c.name,
            grade: c.grade,
            students: 0,
            progress: 0,
          }))
        )
      } catch {
        if (!mounted) return
        setClasses([])
      }
    }

    fetchClasses()

    return () => {
      mounted = false
    }
  }, [user?.id, authLoading, lang])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!className || !grade) return
    setCreating(false)
    setClassName("")
    setGrade("")
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">Class Management</h2>
          <p className="text-muted">Create classes and track your students</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          Create New Class
        </Button>
      </div>

      {creating && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>New Class</CardTitle>
            <CardDescription>Add a new class and start tracking your students</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="class-name">Class Name</Label>
                <Input
                  id="class-name"
                  placeholder="e.g. Grade 1 - Section A"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">Grade Level</Label>
                <Select value={grade} onValueChange={(v) => setGrade(v ?? "")}>
                  <SelectTrigger id="grade">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grade1">Grade 1</SelectItem>
                    <SelectItem value="grade2">Grade 2</SelectItem>
                    <SelectItem value="grade3">Grade 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <CardFooter className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create</Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Classes</CardTitle>
          <CardDescription>Manage classes and track student progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="pb-3 font-medium">Class Name</th>
                  <th className="pb-3 font-medium">Grade</th>
                  <th className="pb-3 font-medium">Students</th>
                  <th className="pb-3 font-medium">Progress</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((c) => (
                  <tr key={c.id} className="border-b border-border/50 hover:bg-surface/50 transition">
                    <td className="py-3 text-text">{c.name}</td>
                    <td className="py-3 text-muted">{c.grade}</td>
                    <td className="py-3 text-text">{c.students} students</td>
                    <td className="py-3 text-text">{c.progress}%</td>
                    <td className="py-3">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/teacher/classes/${c.id}`)}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {classes.length === 0 && (
            <div className="py-8 text-center text-muted">No classes yet.</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
