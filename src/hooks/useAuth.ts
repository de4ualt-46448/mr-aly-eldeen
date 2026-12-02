import { useEffect, useState, useCallback } from "react"
import { User } from "@/types"
import { supabase } from "@/lib/supabase"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data: { user } } = supabase.auth.getUser()
    setUser(mapUser(user))
    setLoading(false)

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapUser(session?.user ?? null))
      setLoading(false)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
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

type Role = User["role"]
