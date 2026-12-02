import { Link } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import {
  BookOpen,
  Star,
  ShieldCheck,
  Users,
  Sparkles,
  Play,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const FEATURES = [
  {
    title: "دروس تفاعلية",
    desc: "شرح مبسط لمنهج الصفوف الإعدادية مع أمثلة تطبيقية وتمارين.",
    icon: BookOpen,
  },
  {
    title: "اختبارات فورية",
    desc: "أسئلة اختيار من متعدد مع تغذية راجعة فورية بعد كل إجابة.",
    icon: Star,
  },
  {
    title: "تتبع التقدم",
    desc: "افحص دروسك المنجزة ومتوسط درجاتك وشهاداتك أولاً بأول.",
    icon: ShieldCheck,
  },
  {
    title: "لوحة المعلم",
    desc: "إدارة الفصول الدراسية ومتابعة تقدم الطلاب وإنجازاتهم.",
    icon: Users,
  },
  {
    title: "شهادات إتمام",
    desc: "احصل على شهادة عند إكمال الدروس والاختبارات بنجاح.",
    icon: Sparkles,
  },
  {
    title: "عربية بالكامل",
    desc: "منصة باللغة العربية مع واجهة من اليمين إلى اليسار (RTL).",
    icon: Play,
  },
]

const STATS = [
  { label: "الطلاب", value: "1,200+" },
  { label: "الدروس", value: "9+" },
  { label: "معدل النجاح", value: "92%" },
  { label: "الدعم", value: "24/7" },
]

export function HomePage() {
  return (
    <div className="min-h-screen bg-background text-text">
      <Navbar />
      <main>
        {/* Hero */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            المنصة الرائدة<span className="text-primary"> للتعلم الرياضي</span>
          </h1>
          <p className="text-lg text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            منهج رياضيات للصفوف الأولى والثانية والثالثة الإعدادية، شرح تفاعلي،
            اختبارات فورية، وشهادات معتمدة عند الإكمال.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="px-8 py-3 text-lg" asChild>
              <Link to="/grades">ابدأ التعلم</Link>
            </Button>
            <Button variant="outline" className="px-8 py-3 text-lg" asChild>
              <Link to="/grades">استعرض الصفوف</Link>
            </Button>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-surface/30">
          <div className="px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-1">
                  <span className="text-2xl font-bold text-text">{s.value}</span>
                  <span className="text-sm text-muted">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-14">
            <h2 className="text-2xl font-bold text-text mb-3">لماذا تختار منصتنا؟</h2>
            <p className="text-muted">كل ما يحتاجه الطالب والمعلم في مكان واحد</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-xl border border-border/50 bg-surface/40 hover:border-primary/50 hover:bg-surface/60 transition group cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-text">{f.title}</h3>
                  </div>
                  <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-surface border-y border-border py-20">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-2xl font-bold text-text mb-3">آراء المستفيدين</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="p-6 rounded-xl border border-border bg-background/30">
                <p className="text-muted italic mb-4">
                  "غيرت الطريقة التي أدرس بها الرياضيات، أولادي يفهمون الدروس بسرعة أكبر."
                </p>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-text">أم أحمد</span>
                  <span className="text-xs text-muted">ولي أمر</span>
                </div>
              </div>
              <div className="p-6 rounded-xl border border-border bg-background/30">
                <p className="text-muted italic mb-4">
                  "الاختبارات الفورية تساعدني على معرفة نقاط ضعفي وتصحيحها قبل الامتحان."
                </p>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-text">خالد ت.</span>
                  <span className="text-xs text-muted">
                    طالب، الصف الثاني الإعدادي
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="bg-primary rounded-2xl p-8 sm:p-12 text-primary-foreground text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">مستعد للبدء؟</h2>
            <p className="text-primary-foreground/90 mb-8 max-w-lg mx-auto">
              اختر صفك وابدأ درسك الأول الآن، التسجيل مجاني ومفتوح للجميع.
            </p>
            <Button className="bg-background text-primary hover:bg-primary/90 px-8 py-3 text-lg" asChild>
              <Link to="/grades">
                اختر صفك الدراسي <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}
