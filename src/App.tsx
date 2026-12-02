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
            <Route
              path="/dashboard"
              element={
                <RequireRole allowedRoles={["student", "parent"] as Role[]}>
                  <DashboardPage />
                </RequireRole>
              }
            />
            <Route
              path="/certificates"
              element={
                <RequireRole allowedRoles={["student", "parent"] as Role[]}>
                  <CertificatesPage />
                </RequireRole>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireRole allowedRoles={["admin"]}>
                  <AdminPage />
                </RequireRole>
              }
            />
            <Route
              path="/teacher"
              element={
                <RequireRole allowedRoles={["teacher"]}>
                  <TeacherDashboardPage />
                </RequireRole>
              }
            />
            <Route
              path="/teacher/classes"
              element={
                <RequireRole allowedRoles={["teacher"]}>
                  <ClassManagementPage />
                </RequireRole>
              }
            />
            <Route
              path="/teacher/classes/create"
              element={
                <RequireRole allowedRoles={["teacher"]}>
                  <ClassManagementPage />
                </RequireRole>
              }
            />
            <Route
              path="/teacher/classes/:id"
              element={
                <RequireRole allowedRoles={["teacher"]}>
                  <ClassManagementPage />
                </RequireRole>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </ToastProvider>
  )
}
