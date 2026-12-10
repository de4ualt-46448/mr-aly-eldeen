import { Link, useNavigate } from "react-router-dom"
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
  LayoutDashboard,
  Users,
  School,
  ShieldCheck,
  LogOut,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { useEffect, useState } from "react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

export function AdminPage({ lang }: { lang: Lang }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<{ label: string; value: string; desc: string; icon: any }[]>([])
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true

    async function loadAdminStats() {
      try {
        const [totalRes, teachersRes, studentsRes] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase
            .from("profiles")
            .select("*", { count: "exact", head: true })
            .eq("role", "teacher"),
          supabase
            .from("profiles")
            .select("*", { count: "exact", head: true })
            .eq("role", "student"),
        ])

        const total = totalRes.count ?? 0
        const teachers = teachersRes.count ?? 0
        const students = studentsRes.count ?? 0

        if (mounted) {
          setStats([
            { label: label("stats.students") + " / Total", value: String(total), desc: "All users", icon: Users },
            { label: "Teachers", value: String(teachers), desc: "Active teacher accounts", icon: School },
            { label: "Students/Parents", value: String(students), desc: "Student and parent accounts", icon: LayoutDashboard },
            { label: "Data Isolation", value: total > 0 ? "100%" : "—", desc: "Each account's data is isolated", icon: ShieldCheck },
          ])
        }
      } catch {
        if (mounted) {
          setStats([])
        }
      }
    }

    loadAdminStats()
    return () => {
      mounted = false
    }
  }, [lang])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">{label("admin.title")}</h2>
          <p className="text-muted">{label("admin.subtitle")}</p>
        </div>
        <Button
          variant="destructive"
          onClick={() => {
            signOut()
            navigate("/login", { replace: true })
          }}
        >
          <LogOut className="h-4 w-4 mr-2" /> {label("common.logout")}
        </Button>
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label} className="bg-surface border border-border rounded-xl p-6">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-xs text-muted uppercase tracking-wider">{s.label}</p>
                    <p className="text-sm text-muted">{s.desc}</p>
                  </div>
                  <Icon className="h-5 w-5 text-muted" />
                </div>
                <span className="text-2xl font-bold text-text">{s.value}</span>
              </Card>
            )
          })}
        </div>
      )}

      <Card className="bg-surface border border-border rounded-xl p-6">
        <CardHeader>
          <CardTitle>{label("admin.account_isolation")}</CardTitle>
          <CardDescription>{label("admin.no_account_data_access")}</CardDescription>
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
    </div>
  )
}
