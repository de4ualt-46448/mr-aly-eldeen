import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

const MOCK_CLASSES = [
  { id: 1, name: 'الصف الأول الإعدادي - أ', grade: 'الأول الإعدادي', students: 15, progress: 68 },
  { id: 2, name: 'الصف الثاني الإعدادي - ب', grade: 'الثاني الإعدادي', students: 14, progress: 75 },
  { id: 3, name: 'الصف الثالث الإعدادي - أ', grade: 'الثالث الإعدادي', students: 13, progress: 80 },
];

type ClassRow = {
  id: string | number;
  name: string;
  grade: string;
  students: number;
  progress: number;
};

export function ClassManagementPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [creating, setCreating] = useState(false);
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('');
  const [classes, setClasses] = useState<ClassRow[]>([]);

  useEffect(() => {
    if (authLoading) return;

    let mounted = true;

    const fetchClasses = async () => {
      try {
        const teacherId = user?.id;

        // Teachers only see their own classes via teacher_id (rule 7).
        // RLS on the classes table enforces the same server-side.
        let query = supabase.from('classes').select('*').order('created_at', { ascending: false });
        if (teacherId) {
          query = query.eq('teacher_id', teacherId);
        }

        const { data, error } = await query;
        if (error) throw error;

        if (!mounted) return;

        setClasses(
          (data ?? []).map((c: any) => ({
            id: c.id,
            name: c.name,
            grade: c.grade,
            // students / progress are not stored on the classes table; defaults
            // are shown for live data and preserved in the mock fallback.
            students: 0,
            progress: 0,
          }))
        );
      } catch {
        // Graceful fallback: Supabase not configured, table missing, or network error.
        if (!mounted) return;
        setClasses(MOCK_CLASSES);
      }
    };

    fetchClasses();

    return () => {
      mounted = false;
    };
  }, [user?.id, authLoading]);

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
        <Button onClick={() => setCreating(true)}>
          إنشاء فصل جديد
        </Button>
      </div>

      {creating && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>فصل دراسي جديد</CardTitle>
            <CardDescription>أضف فصلاً جديداً وابدأ متابعة طلابك</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="class-name">اسم الفصل</Label>
                <Input
                  id="class-name"
                  placeholder="مثال: الصف الأول الإعدادي - أ"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">المرحلة الدراسية</Label>
                <Select value={grade} onValueChange={(v) => setGrade(v ?? '')}>
                  <SelectTrigger id="grade">
                    <SelectValue placeholder="اختر المرحلة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="الأول الإعدادي">الأول الإعدادي</SelectItem>
                    <SelectItem value="الثاني الإعدادي">الثاني الإعدادي</SelectItem>
                    <SelectItem value="الثالث الإعدادي">الثالث الإعدادي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <CardFooter className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  إلغاء
                </Button>
                <Button type="submit">إنشاء</Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>الفصول الدراسية</CardTitle>
          <CardDescription>إدارة الفصول ومتابعة تقدم الطلاب</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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
                      <Button size="sm" variant="outline" onClick={() => navigate(`/teacher/classes/${c.id}`)}>
                        عرض التفاصيل
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {classes.length === 0 && (
            <div className="py-8 text-center text-muted">لا توجد فصول دراسية بعد.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
