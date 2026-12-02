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
        const client = supabase
        if (!client) {
          if (mounted) setUser(null)
          return
        }
        const { data } = await client.auth.getUser()
        if (mounted) setUser(mapUser(data?.user ?? null))
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadUser()

    try {
      const client = supabase
      if (client) {
        const { data } = client.auth.onAuthStateChange(
          (_event, session) => {
            if (!mounted) return
            setUser(mapUser(session?.user ?? null))
            setLoading(false)
          }
        )
        subscription = data?.subscription
      } else if (mounted) {
        setLoading(false)
      }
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
      await supabase?.auth.signOut()
    } catch {
      // ignore sign-out errors
    }
    setUser(null)
    setLoading(false)
  }, [])

  return { user, loading, signOut, authenticated: !!user }
}

function mapUser(u: any): User | null {
  if (!u) return null
  return {
    id: u.id,
    email: u.email ?? "",
    full_name: u.user_metadata?.full_name ?? u.email ?? "",
    role: (u.user_metadata?.role as Role) ?? "student",
    avatar_url: u.user_metadata?.avatar_url,
    created_at: u.created_at ?? "",
  }
}

export function getHomePath(role: Role) {
  if (role === "admin") return "/admin"
  if (role === "teacher") return "/teacher/classes"
  return "/dashboard"
}

type Role = User["role"]
