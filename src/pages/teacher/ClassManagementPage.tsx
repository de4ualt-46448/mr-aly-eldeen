import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function ClassManagementPage() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('');

  const classes = [
    { id: 1, name: 'الصف الأول الإعدادي - أ', grade: 'الأول الإعدادي', students: 15, progress: 68 },
    { id: 2, name: 'الصف الثاني الإعدادي - ب', grade: 'الثاني الإعدادي', students: 14, progress: 75 },
    { id: 3, name: 'الصف الثالث الإعدادي - أ', grade: 'الثالث الإعدادي', students: 13, progress: 80 },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className || !grade) return;
    setCreating(false);
    setClassName('');
    setGrade('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-text">إدارة الفصول</h2>
          <p className="text-muted">إنشاء الفصول الدراسية ومتابعة طلابك</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium transition"
        >
          إنشاء فصل جديد
        </button>
      </div>

      {creating && (
        <div className="bg-surface border border-border rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-text mb-4">فصل دراسي جديد</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">اسم الفصل</label>
              <input
                className="w-full px-3 py-2 bg-surface/50 border border-border rounded-lg text-text focus:border-amber-500 focus:outline-none"
                placeholder="مثال: الصف الأول الإعدادي - أ"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">المرحلة الدراسية</label>
              <select
                className="w-full px-3 py-2 bg-surface/50 border border-border rounded-lg text-text focus:border-amber-500 focus:outline-none"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              >
                <option value="">اختر المرحلة</option>
                <option value="الأول الإعدادي">الأول الإعدادي</option>
                <option value="الثاني الإعدادي">الثاني الإعدادي</option>
                <option value="الثالث الإعدادي">الثالث الإعدادي</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium"
              >
                إنشاء
              </button>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-4 py-2 border border-border rounded-lg text-text hover:bg-surface/80"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="pb-3 font-medium">اسم الفصل</th>
                <th className="pb-3 font-medium">المرحلة</th>
                <th className="pb-3 font-medium">عدد الطلاب</th>
                <th className="pb-3 font-medium">متوسط التقدم</th>
                <th className="pb-3 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-surface/50 transition">
                  <td className="py-3 text-text">{c.name}</td>
                  <td className="py-3 text-muted">{c.grade}</td>
                  <td className="py-3 text-text">{c.students} طالب</td>
                  <td className="py-3 text-text">{c.progress}%</td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/teacher/classes/${c.id}`)}
                        className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded text-xs border border-blue-500/30 hover:bg-blue-500/20"
                      >
                        عرض التفاصيل
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {classes.length === 0 && (
          <div className="py-8 text-center text-muted">لا توجد فصول دراسية بعد.</div>
        )}
      </div>
    </div>
  );
}
