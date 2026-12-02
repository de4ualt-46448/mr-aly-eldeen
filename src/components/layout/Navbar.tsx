import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  Home,
  GraduationCap,
  LayoutDashboard,
  School,
  Certificate,
  LogIn,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/grades", label: "الصفوف", icon: GraduationCap },
  { href: "/dashboard", label: "لوحة الطالب", icon: LayoutDashboard },
  { href: "/teacher", label: "لوحة المعلم", icon: School },
  { href: "/certificates", label: "الشهادات", icon: Certificate },
  { href: "/login", label: "تسجيل الدخول", icon: LogIn },
]

export function Navbar() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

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
          {NAV_ITEMS.map((item) => {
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
          <div className="absolute right-0 top-0 h-full w-full p-6 bg-surface border-l border-border shadow-xl transform transition-transform rtl:-translate-x-full lg:translate-x-0">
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
              {NAV_ITEMS.map((item) => {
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
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
