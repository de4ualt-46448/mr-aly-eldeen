import { useEffect, useState, useCallback } from "react"
import { User } from "@/types"
import { supabase } from "@/lib/supabase"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    let subscription: any

    const loadUser = async () => {
      try {
        const { data } = await supabase.auth.getUser()
        if (mounted) setUser(await resolveUser(data?.user ?? null))
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadUser()

    try {
      const { data } = supabase.auth.onAuthStateChange(
        async (_event, session) => {
          if (!mounted) return
          setUser(await resolveUser(session?.user ?? null))
          setLoading(false)
        }
      )
      subscription = data?.subscription
    } catch {
      if (mounted) setLoading(false)
    }

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut()
    } catch {
      // ignore sign-out errors
    }
    setUser(null)
    setLoading(false)
  }, [])

  return { user, loading, signOut, authenticated: !!user }
}

async function resolveUser(u: any): Promise<User | null> {
  if (!u) return null

  // Read role from profiles table (source of truth), fallback to user_metadata
  let role: Role = "student"
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", u.id)
      .single()
    if (profile?.role) {
      role = profile.role as Role
    }
  } catch {
    // fall through to user_metadata fallback
  }

  return {
    id: u.id,
    email: u.email ?? "",
    full_name: u.user_metadata?.full_name ?? u.email ?? "",
    role,
    avatar_url: u.user_metadata?.avatar_url,
    created_at: u.created_at ?? "",
  }
}

export function getHomePath(role: Role) {
  if (role === "admin") return "/admin"
  if (role === "teacher") return "/teacher"
  return "/dashboard"
}

type Role = User["role"]
