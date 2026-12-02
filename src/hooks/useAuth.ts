import { useEffect, useState, useCallback } from "react"
import type { User, Role } from "@/types"
import { supabase } from "@/lib/supabase"

function validRole(value: unknown): Role | null {
  return value === "student" || value === "parent" || value === "teacher" || value === "admin"
    ? value
    : null
}

async function mapAuthenticatedUser(authUser: any): Promise<User | null> {
  if (!authUser) return null

  let profile: Record<string, unknown> | null = null
  if (supabase) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, role, avatar_url, created_at")
      .eq("id", authUser.id)
      .maybeSingle()
    profile = data
  }

  // Metadata is user-editable. It may only supply the public signup roles;
  // teacher/admin privileges must come from the RLS-protected profiles row.
  const metadataRole = authUser.user_metadata?.role
  const fallbackRole: Role = metadataRole === "parent" ? "parent" : "student"
  return {
    id: authUser.id,
    email: authUser.email ?? "",
    full_name: typeof profile?.full_name === "string"
      ? profile.full_name
      : authUser.user_metadata?.full_name ?? authUser.email ?? "",
    role: validRole(profile?.role) ?? fallbackRole,
    avatar_url: typeof profile?.avatar_url === "string"
      ? profile.avatar_url
      : authUser.user_metadata?.avatar_url,
    created_at: typeof profile?.created_at === "string"
      ? profile.created_at
      : authUser.created_at ?? "",
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    let subscription: { unsubscribe: () => void } | undefined

    const resolveUser = async (authUser: any) => {
      try {
        const mapped = await mapAuthenticatedUser(authUser)
        if (mounted) setUser(mapped)
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    if (supabase) {
      void supabase.auth.getUser().then(({ data }) => resolveUser(data.user))
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        // Defer Supabase queries until after the auth callback releases its lock.
        window.setTimeout(() => {
          if (mounted) void resolveUser(session?.user ?? null)
        }, 0)
      })
      subscription = data.subscription
    } else {
      setUser(null)
      setLoading(false)
    }

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await supabase?.auth.signOut()
    } finally {
      setUser(null)
      setLoading(false)
    }
  }, [])

  return { user, loading, signOut, authenticated: !!user }
}

export function getHomePath(role: Role) {
  if (role === "admin") return "/admin"
  if (role === "teacher") return "/teacher/classes"
  return "/dashboard"
}
