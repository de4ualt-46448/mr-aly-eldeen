import { useNavigate } from "react-router-dom"
import {
  BookOpen,
  Star,
  ShieldCheck,
  Users,
  Sparkles,
  Play,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

const FEATURES = [
  {
    titleKey: "features.interactive_lessons.title",
    descKey: "features.interactive_lessons.desc",
    icon: BookOpen,
  },
  {
    titleKey: "features.instant_tests.title",
    descKey: "features.instant_tests.desc",
    icon: Star,
  },
  {
    titleKey: "features.progress_tracking.title",
    descKey: "features.progress_tracking.desc",
    icon: ShieldCheck,
  },
  {
    titleKey: "features.teacher_dashboard.title",
    descKey: "features.teacher_dashboard.desc",
    icon: Users,
  },
  {
    titleKey: "features.certificates.title",
    descKey: "features.certificates.desc",
    icon: Sparkles,
  },
  {
    titleKey: "features.arabic.title",
    descKey: "features.arabic.desc",
    icon: Play,
  },
]

export function HomePage({ lang }: { lang: Lang }) {
  const { authenticated } = useAuth()
  const navigate = useNavigate()
  const label = (key: string) => t(key as any, lang)

  const handleStartLearning = () => {
    if (!authenticated) {
      navigate("/login")
      return
    }
    navigate("/grades")
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <main>
        {/* Hero */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            {label("hero.title")}
          </h1>
          <p className="text-lg text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            {label("hero.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="px-8 py-3 text-lg" onClick={handleStartLearning}>
              {label("hero.start_learning")}
            </Button>
            <Button
              variant="outline"
              className="px-8 py-3 text-lg"
              onClick={() => navigate("/grades")}
            >
              {label("hero.browse_grades")}
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-14">
            <h2 className="text-2xl font-bold text-text mb-3">{label("features.title")}</h2>
            <p className="text-muted">{label("features.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.titleKey}
                  className="p-6 rounded-xl border border-border/50 bg-surface/40 hover:border-primary/50 hover:bg-surface/60 transition"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-text">{label(f.titleKey)}</h3>
                  </div>
                  <p className="text-sm text-muted leading-relaxed">
                    {label(f.descKey)}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="bg-primary rounded-2xl p-8 sm:p-12 text-primary-foreground text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">{label("cta.title")}</h2>
            <p className="text-primary-foreground/90 mb-8 max-w-lg mx-auto">
              {label("cta.subtitle")}
            </p>
            <Button
              className="bg-background text-primary hover:bg-white/10 px-8 py-3 text-lg"
              onClick={handleStartLearning}
            >
              {label("cta.button")}
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}
