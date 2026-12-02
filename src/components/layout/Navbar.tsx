import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  Home,
  GraduationCap,
  LayoutDashboard,
  School,
  Certificate,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import type { Role } from "@/types"

const PUBLIC_ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/grades", label: "الصفوف", icon: GraduationCap },
  { href: "/certificates", label: "الشهادات", icon: Certificate },
]

const ROLE_ITEMS: Record<Role, { href: string; label: string; icon: any }[]> = {
  student: [
    { href: "/dashboard", label: "لوحة الطالب", icon: LayoutDashboard },
  ],
  parent: [
    { href: "/dashboard", label: "لوحة الطالب", icon: LayoutDashboard },
  ],
  teacher: [
    { href: "/teacher/classes", label: "إدارة الفصول", icon: School },
  ],
  admin: [
    { href: "/admin", label: "لوحة الأدمن", icon: LayoutDashboard },
  ],
}

export function Navbar() {
  const navigate = useNavigate()
  const { user, authenticated, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const role = user?.role

  const roleItems = authenticated && role ? ROLE_ITEMS[role] : []
  const showLogin = !authenticated

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14">
        <Link
          to="/"
          className={cn(
            "flex items-center gap-2 text-text font-bold text-lg",
            "rtl:row-start-1"
          )}
          onClick={() => navigate("/")}
        >
          <span className="text-primary font-bold">م</span>
          <span>السيد Aly Eldeen</span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {PUBLIC_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/"}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted hover:bg-surface/50 hover:text-text"
                  )
                }
              >
                <Icon className={cn("h-4 w-4", "rtl:rotate-180")} />
                {item.label}
              </NavLink>
            )
          })}
          {roleItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted hover:bg-surface/50 hover:text-text"
                  )
                }
              >
                <Icon className={cn("h-4 w-4", "rtl:rotate-180")} />
                {item.label}
              </NavLink>
            )
          })}
          {showLogin && (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted hover:bg-surface/50 hover:text-text"
                )
              }
            >
              <LogIn className={cn("h-4 w-4", "rtl:rotate-180")} />
              تسجيل الدخول
            </NavLink>
          )}
          {authenticated && (
            <button
              onClick={() => {
                signOut()
                navigate("/login", { replace: true })
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition text-muted hover:bg-surface/50 hover:text-text"
              aria-label="تسجيل الخروج"
            >
              <LogOut className="h-4 w-4" /> خروج
            </button>
          )}
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="p-2 rounded-lg text-muted hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="فتح القائمة"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-background/95 backdrop-blur" />
          <div className="absolute right-0 top-0 h-full w-full overflow-y-auto sm:overflow-y-visible p-6 bg-surface border-l border-border shadow-xl transform transition-transform rtl:-translate-x-full lg:translate-x-0">
            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-text">القائمة</span>
              <button
                onClick={() => setOpen(false)}
                className="p-2 text-muted hover:text-text"
                aria-label="إغلاق القائمة"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {PUBLIC_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition",
                      "rtl:text-right"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 text-primary", "rtl:rotate-180")} />
                    {item.label}
                  </Link>
                )
              })}
              {roleItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition",
                      "rtl:text-right"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 text-primary", "rtl:rotate-180")} />
                    {item.label}
                  </Link>
                )
              })}
              {showLogin && (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition",
                    "rtl:text-right"
                  )}
                >
                  <LogIn className={cn("h-4 w-4 text-primary", "rtl:rotate-180")} />
                  تسجيل الدخول
                </Link>
              )}
              {authenticated && (
                <button
                  onClick={() => {
                    signOut()
                    navigate("/login", { replace: true })
                    setOpen(false)
                  }}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition text-muted hover:bg-surface/50 hover:text-text",
                    "rtl:text-right"
                  )}
                >
                  <LogOut className="h-4 w-4" /> خروج
                </button>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
