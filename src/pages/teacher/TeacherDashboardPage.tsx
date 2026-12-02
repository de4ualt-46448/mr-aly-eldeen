import { useNavigate } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart3,
  Zap,
  BookOpen,
} from "lucide-react"

export function TeacherDashboardPage() {
  const navigate = useNavigate()
  const stats = [
    { label: "الفصول الدراسية", value: "3 فصول", desc: "مفعلة حالياً", icon: LayoutDashboard },
    { label: "الطلاب المسجلين", value: "42 طالب", desc: "في جميع الفصول", icon: Users },
    { label: "المهام النشطة", value: "8 مهام", desc: "قيد التوزيع", icon: ClipboardList },
    { label: "متوسط تقدم الفصل", value: "72%", desc: "نسبة الإكمال الإجمالية", icon: BarChart3 },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">لوحة المعلم</h2>
          <p className="text-muted">إدارة الفصول الدراسية ومتابعة تقدم الطلاب</p>
        </div>
        <button
          onClick={() => navigate('/teacher/classes')}
          className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/80 rounded-lg font-medium transition"
        >
          إدارة الفصول
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-surface border border-border rounded-xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-muted uppercase tracking-wider">{s.label}</p>
                  <p className="text-sm text-muted">{s.desc}</p>
                </div>
                <Icon className="h-5 w-5 text-muted" />
              </div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-2xl font-bold text-text">{s.value}</span>
                <span className="text-xs text-muted">{s.desc}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick actions */}
      <div className="bg-surface border border-border rounded-xl p-6 mb-10">
        <h3 className="text-lg font-semibold text-text mb-4">إجراءات سريعة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/teacher/classes/create')}
            className="flex flex-col items-center gap-2 px-4 py-4 border border-border rounded-lg text-text hover:bg-surface/80 transition cursor-pointer"
          >
            <Zap className="text-amber-400 h-5 w-5" />
            <span className="text-sm font-medium">إنشاء فصل جديد</span>
          </button>
          <button
            onClick={() => navigate('/teacher/classes')}
            className="flex flex-col items-center gap-2 px-4 py-4 border border-border rounded-lg text-text hover:bg-surface/80 transition cursor-pointer"
          >
            <Users className="text-blue-400 h-5 w-5" />
            <span className="text-sm font-medium">عرض جميع الفصول</span>
          </button>
          <button
            onClick={() => navigate('/grades')}
            className="flex flex-col items-center gap-2 px-4 py-4 border border-border rounded-lg text-text hover:bg-surface/80 transition cursor-pointer"
          >
            <BookOpen className="text-green-400 h-5 w-5" />
            <span className="text-sm font-medium">استعراض الدروس</span>
          </button>
        </div>
      </div>

      {/* Recent classes */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text mb-4">الفصول الأخيرة</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="pb-3 font-medium">الفصل</th>
                <th className="pb-3 font-medium">المرحلة</th>
                <th className="pb-3 font-medium">عدد الطلاب</th>
                <th className="pb-3 font-medium">متوسط التقدم</th>
                <th className="pb-3 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'الصف الأول الإعدادي - أ', grade: 'الأول الإعدادي', students: 15, progress: 68, status: 'نشط' },
                { name: 'الصف الثاني الإعدادي - ب', grade: 'الثاني الإعدادي', students: 14, progress: 75, status: 'نشط' },
                { name: 'الصف الثالث الإعدادي - أ', grade: 'الثالث الإعدادي', students: 13, progress: 80, status: 'نشط' },
              ].map((c) => (
                <tr key={c.name} className="border-b border-border/50 hover:bg-surface/50 transition">
                  <td className="py-3 text-text">{c.name}</td>
                  <td className="py-3 text-muted">{c.grade}</td>
                  <td className="py-3 text-text">{c.students} طالب</td>
                  <td className="py-3 text-text">{c.progress}%</td>
                  <td className="py-3">
                    <span className="px-2 py-1 bg-green-500/10 text-green-400 rounded text-xs border border-green-500/30">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
