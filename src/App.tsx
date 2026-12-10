import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { RequireRole } from "@/components/auth/RequireRole"
import { ToastProvider } from "@/components/ui/toast"
import { HomePage } from "@/pages/home/HomePage"
import { GradePage } from "@/pages/grades/GradePage"
import { LessonPage } from "@/pages/lesson/LessonPage"
import { LoginPage } from "@/pages/auth/LoginPage"
import { SignupPage } from "@/pages/auth/SignupPage"
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { CertificatesPage } from "@/pages/certificates/CertificatesPage"
import { AdminPage } from "@/pages/admin/AdminPage"
import { TeacherDashboardPage } from "@/pages/teacher/TeacherDashboardPage"
import { ClassManagementPage } from "@/pages/teacher/ClassManagementPage"
import type { Role } from "@/types"
import { LanguageProvider } from "@/context/LanguageContext"
import { useLanguage } from "@/context/LanguageContext"

function supabaseNotConfigured() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return !(
    url &&
    key &&
    !url.includes("your-project-ref") &&
    !key.includes("your-supabase-anon-key")
  )
}

export function App() {
  const { lang, setLang } = useLanguage()

  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter>
          <div
            className="min-h-screen bg-background text-text rtl-layout"
            dir={lang === "ar" ? "rtl" : "ltr"}
            lang={lang}
          >
            <Navbar setLang={setLang} lang={lang} />
            {supabaseNotConfigured() && (
              <div className="px-4 sm:px-6 lg:px-8 py-3">
                <div className="bg-primary/10 border border-primary/20 text-primary rounded-xl p-4">
                  <p className="text-sm">
                    {lang === "ar"
                      ? "تم اكتشاف أن بيانات Supabase غير مضبوطة بعد. أضف بيانات الاعتماد الحقيقية (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) في ملف .env، ثم نفذ supabase/schema.sql في لوحة تحكم Supabase."
                      : "Supabase credentials are not configured yet. To enable account creation and login, add real credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to the .env file, then run supabase/schema.sql in the Supabase dashboard."}
                  </p>
                </div>
              </div>
            )}
            <Routes>
              <Route path="/" element={<HomePage lang={lang} />} />
              <Route path="/grades" element={<GradePage lang={lang} />} />
              <Route path="/lesson/:gradeId" element={<LessonPage lang={lang} />} />
              <Route path="/login" element={<LoginPage lang={lang} />} />
              <Route path="/signup" element={<SignupPage lang={lang} />} />
              <Route
                path="/dashboard"
                element={
                  <RequireRole allowedRoles={["student", "parent"] as Role[]}>
                    <DashboardPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/certificates"
                element={
                  <RequireRole allowedRoles={["student", "parent"] as Role[]}>
                    <CertificatesPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireRole allowedRoles={["admin"]}>
                    <AdminPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/teacher"
                element={
                  <RequireRole allowedRoles={["teacher"]}>
                    <TeacherDashboardPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/teacher/classes"
                element={
                  <RequireRole allowedRoles={["teacher"]}>
                    <ClassManagementPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/teacher/classes/create"
                element={
                  <RequireRole allowedRoles={["teacher"]}>
                    <ClassManagementPage lang={lang} />
                  </RequireRole>
                }
              />
              <Route
                path="/teacher/classes/:id"
                element={
                  <RequireRole allowedRoles={["teacher"]}>
                    <ClassManagementPage lang={lang} />
                  </RequireRole>
                }
              />
            </Routes>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  )
}
