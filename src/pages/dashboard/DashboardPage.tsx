import React from "react"
import { Link } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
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
  Clock,
  BookOpen,
  TrendingUp,
  Award,
  ChevronRight,
} from "lucide-react"

const STATS = [
  {
    label: "ساعات الدراسة",
    value: "12 ساعة",
    desc: "هذا الأسبوع",
    icon: Clock,
  },
  {
    label: "الدروس المنجزة",
    value: "5 / 9",
    desc: "معدل الإكمال 55%",
    icon: BookOpen,
  },
  {
    label: "المتوسط التراكمي",
    value: "78%",
    desc: "تحسن بنسبة 12%",
    icon: TrendingUp,
  },
  {
    label: "الشهادات",
    value: "شهادتان",
    desc: "مستحقة",
    icon: Award,
  },
]

const UPCOMING = {
  title: "الجذور التربيعية",
  grade: "الصف الثالث الإعدادي",
  desc: "الدرس التالي في مسارك التعليمي",
}

const ACTIVITIES = [
  { time: "منذ ساعتين", action: "أكملت درساً", target: "المعادلة الخطية", status: "منجز" },
  { time: "منذ 5 ساعات", action: "أجريت اختباراً", target: "أنواع المضلعات", status: "ناجح" },
  { time: "الأمس", action: "حصلت على شهادة", target: "الأعداد الطبيعية", status: "مستحق" },
]

export function DashboardPage() {
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">لوحة الطالب</h1>
          <p className="text-muted">إحصائياتك الشخصية وتقدمك الدراسي</p>
        </div>
        <Button asChild className="px-4 py-2">
          <Link to="/certificates">عرض الشهادات</Link>
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {STATS.map((s) => {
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming lesson */}
        <Card className="lg:col-span-2 border border-border rounded-xl p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-lg font-bold text-text mb-1">الدرس القادم</h2>
              <p className="text-sm text-muted">{UPCOMING.grade}</p>
            </div>
            <Button asChild>
              <Link to="/lesson/3">
                ابدأ الدرس <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <p className="text-text font-semibold text-lg mb-4">{UPCOMING.title}</p>
          <p className="text-muted text-sm">{UPCOMING.desc}</p>
        </Card>

        {/* Quick actions */}
        <Card className="border border-border rounded-xl p-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button asChild className="w-full text-right">
                <Link to="/grades">ابدأ درساً</Link>
              </Button>
              <Button variant="outline" asChild className="w-full text-right">
                <Link to="/teacher">لوحة المعلم</Link>
              </Button>
              <Button variant="outline" asChild className="w-full text-right">
                <Link to="/certificates">شهاداتي</Link>
              </Button>
              <Button variant="ghost" asChild className="w-full text-right">
                <Link to="/grades">جميع الدروس</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <div className="mt-10">
        <Card className="border border-border rounded-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">النشاط الأخير</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="pb-3 font-medium">الوقت</th>
                    <th className="pb-3 font-medium">الإجراء</th>
                    <th className="pb-3 font-medium">الهدف</th>
                    <th className="pb-3 font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVITIES.map((a) => (
                    <tr key={a.time} className="border-b border-border/50 hover:bg-surface/50 transition">
                      <td className="py-3 text-muted">{a.time}</td>
                      <td className="py-3 text-text">{a.action}</td>
                      <td className="py-3 text-text">{a.target}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs border font-medium ${
                            a.status === "منجز"
                              ? "border-green-500/30 bg-green-500/10 text-green-400"
                              : a.status === "ناجح"
                                ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {ACTIVITIES.length === 0 && (
              <div className="py-8 text-center text-muted">لا نشاط بعد.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
