import { Link } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { GRADES } from "@/data/lessons"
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

export function GradePage() {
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
        {GRADES.map((grade) => {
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
