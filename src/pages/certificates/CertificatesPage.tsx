import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Award, GraduationCap } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useEffect, useState } from "react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

type Certificate = {
  id?: string
  title: string
  course: string
  date: string
  grade: string
  icon: typeof Award
}

export function CertificatesPage({ lang }: { lang: Lang }) {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true

    async function loadCertificates() {
      try {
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
              date: new Date(c.issued_at).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
              grade: c.grade,
              icon: i % 2 === 0 ? Award : GraduationCap,
            }))
          )
        }
      } catch {
        if (mounted) {
          setCertificates([])
        }
      }
    }

    loadCertificates()
    return () => {
      mounted = false
    }
  }, [lang])

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-text mb-1">{label("dashboard.my_certificates")}</h1>
        <p className="text-muted">
          {lang === "ar" ? "شهادات إتمام الدروس والإنجازات التي حصلت عليها" : "Your completed lesson certificates and achievements"}
        </p>
      </div>

      {certificates.length > 0 ? (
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
                    <span className="text-sm text-muted">Score</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-4">
                  <Button variant="outline" className="w-full">
                    {lang === "ar" ? "تحميل الشهادة" : "Download Certificate"}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-muted">
          {lang === "ar" ? "لا شهادات بعد." : "No certificates yet."}
        </div>
      )}
    </div>
  )
}
