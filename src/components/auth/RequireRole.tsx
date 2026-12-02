import { Navigate } from "react-router-dom"
import { useAuth, getHomePath } from "@/hooks/useAuth"
import type { Role } from "@/types"

/**
 * Route guard: renders children only when the user is authenticated and
 * their role is one of `allowedRoles`. Otherwise redirects to their
 * proper home page based on role (admin / teacher / student-parent).
 *
 * While auth is still resolving (loading), render nothing so we never
 * redirect to /login prematurely or loop. Once resolved, unauthenticated
 * users go to /login and wrong-role users go to their own home.
 */
export function RequireRole({
  children,
  allowedRoles,
}: {
  children: React.ReactNode
  allowedRoles: Role[]
}) {
  const { user, loading, authenticated } = useAuth()

  if (loading) return null

  if (!authenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePath(user.role)} replace />
  }

  return <>{children}</>
}
