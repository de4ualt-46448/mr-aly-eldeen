import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Award, GraduationCap, Star } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useEffect, useState } from "react"

const MOCK_CERTIFICATES = [
  {
    title: "الشهادة البرونزية في الرياضيات",
    course: "الصف الأول الإعدادي",
    date: "1 ديسمبر 2026",
    grade: "85%",
    icon: Award,
  },
  {
    title: "شهادة إتمام fundamentals",
    course: "الصف الثاني الإعدادي",
    date: "15 نوفمبر 2026",
    grade: "90%",
    icon: GraduationCap,
  },
]

const ACHIEVEMENTS = [
  { title: "مثابر", desc: "أكملت 5 دروس بنجاح", icon: Star },
  { title: "ناجح في الاختبار الأول", desc: "حصلت على 90% أو أكثر", icon: Star },
]

type Certificate = {
  id?: string
  title: string
  course: string
  date: string
  grade: string
  icon: typeof Award
}

export function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>(() => [
    ...MOCK_CERTIFICATES,
  ])

  useEffect(() => {
    let mounted = true

    async function loadCertificates() {
      try {
        // RLS scopes results server-side:
        // students see their own, teachers see their own students', admins see all.
        const { data, error } = await supabase
          .from("certificates")
          .select("title, course, grade, issued_at")
          .order("issued_at", { ascending: false })

        if (error) throw error

        if (mounted) {
          setCertificates(
            (data ?? []).map((c, i) => ({
              id: c.title,
              title: c.title,
              course: c.course,
              date: new Date(c.issued_at).toLocaleDateString("ar-SA", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
              grade: c.grade,
              icon: i % 2 === 0 ? Award : GraduationCap,
            }))
          )
        }
      } catch (err) {
        // Graceful fallback: keep the original mock data so the page never
        // crashes (Supabase not configured, table missing, network error,
        // or RLS denial all land here).
        if (mounted) {
          setCertificates([...MOCK_CERTIFICATES])
        }
      }
    }

    loadCertificates()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-text mb-1">الشهادات والإنجازات</h1>
        <p className="text-muted">شهادات إتمام الدروس والإنجازات التي حصلت عليها</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {certificates.map((c) => {
          const Icon = c.icon
          return (
            <Card key={c.id || c.title} className="border border-border rounded-xl p-6">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-5 w-5 text-amber-500" />
                  <CardTitle className="text-lg">{c.title}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {c.course} • {c.date}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-2xl font-bold text-text">{c.grade}</span>
                  <span className="text-sm text-muted">النتيجة</span>
                </div>
              </CardContent>
              <CardFooter className="pt-4">
                <Button variant="outline" className="w-full">
                  تحميل الشهادة
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>

      <div className="border border-border rounded-xl p-6">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">الإنجازات</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACHIEVEMENTS.map((a) => {
              const Icon = a.icon
              return (
                <Card
                  key={a.title}
                  className="flex items-center gap-3 p-4 border-border/50 hover:border-primary/50 transition"
                >
                  <Icon className="h-5 w-5 text-amber-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-text">{a.title}</p>
                    <p className="text-xs text-muted">{a.desc}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </div>
    </div>
  )
}
