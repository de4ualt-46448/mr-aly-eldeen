import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { ToastProvider } from "@/components/ui/toast"
import { HomePage } from "@/pages/home/HomePage"
import { GradePage } from "@/pages/grades/GradePage"
import { LessonPage } from "@/pages/lesson/LessonPage"
import { LoginPage } from "@/pages/auth/LoginPage"
import { SignupPage } from "@/pages/auth/SignupPage"
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { CertificatesPage } from "@/pages/certificates/CertificatesPage"
import { TeacherDashboardPage } from "@/pages/teacher/TeacherDashboardPage"
import { ClassManagementPage } from "@/pages/teacher/ClassManagementPage"

export function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-background text-text rtl-layout">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/grades" element={<GradePage />} />
            <Route path="/lesson/:gradeId" element={<LessonPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/teacher" element={<TeacherDashboardPage />} />
            <Route path="/teacher/classes" element={<ClassManagementPage />} />
            <Route path="/teacher/classes/create" element={<ClassManagementPage />} />
            <Route path="/teacher/classes/:id" element={<ClassManagementPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ToastProvider>
  )
}
