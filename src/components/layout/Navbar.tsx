import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  Home,
  GraduationCap,
  LayoutDashboard,
  School,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import type { Role } from "@/types"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

const PUBLIC_ITEMS = [
  { href: "/", labelKey: "nav.home", icon: Home },
  { href: "/levels", labelKey: "nav.levels", icon: GraduationCap },
]

const ROLE_ITEMS: Record<Role, { href: string; labelKey: string; icon: any }[]> = {
  student: [
    { href: "/dashboard", labelKey: "nav.dashboard_student", icon: LayoutDashboard },
  ],
  parent: [
    { href: "/dashboard", labelKey: "nav.dashboard_student", icon: LayoutDashboard },
  ],
  teacher: [
    { href: "/teacher", labelKey: "nav.teacher_dashboard", icon: School },
  ],
  admin: [
    // Admin link will be shown conditionally based on email
    { href: "/admin", labelKey: "nav.admin_dashboard", icon: LayoutDashboard },
  ],
}

export function Navbar({ lang }: { lang: Lang }) {
  const navigate = useNavigate()
  const { user, authenticated, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const role = user?.role

  const isAdminUser = authenticated && user?.email === "admin@admin.com"
  const roleItems = authenticated && role
    ? (role === "admin" && !isAdminUser ? [] : ROLE_ITEMS[role])
    : []
  const showLogin = !authenticated

  const label = (key: string) => t(key as any, lang)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14">
        <Link
          to="/"
          className="flex items-center gap-2 text-text font-bold text-lg"
          onClick={() => navigate("/")}
        >
          <span className="text-primary font-bold">M</span>
          <span>Mr. Aly Eldeen</span>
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
                <Icon className="h-4 w-4" />
                {label(item.labelKey)}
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
                <Icon className="h-4 w-4" />
                {label(item.labelKey)}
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
              <LogIn className="h-4 w-4" />
              {label("nav.login")}
            </NavLink>
          )}
          {authenticated && (
            <button
              onClick={() => {
                signOut()
                navigate("/login", { replace: true })
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition text-muted hover:bg-surface/50 hover:text-text"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4" /> {label("common.logout")}
            </button>
          )}
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="p-2 rounded-lg text-muted hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-background/95 backdrop-blur" />
          <div className="absolute right-0 top-0 h-full w-full overflow-y-auto sm:overflow-y-visible p-6 bg-surface border-l border-border shadow-xl transform transition-transform -translate-x-full lg:translate-x-0">
            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-text">{label("common.back")}</span>
              <button
                onClick={() => setOpen(false)}
                className="p-2 text-muted hover:text-text"
                aria-label="Close menu"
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
                      "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition"
                    )}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    {label(item.labelKey)}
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
                      "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition"
                    )}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    {label(item.labelKey)}
                  </Link>
                )
              })}
              {showLogin && (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition"
                  )}
                >
                  <LogIn className="h-4 w-4 text-primary" />
                  {label("nav.login")}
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
                    "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition text-muted hover:bg-surface/50 hover:text-text"
                  )}
                >
                  <LogOut className="h-4 w-4" /> {label("common.logout")}
                </button>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
