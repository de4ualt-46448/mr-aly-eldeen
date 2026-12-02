import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Copy .env.example to .env and ' +
      'set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

/**
 * Supabase security notes (Stage 1)
 * -----------------------------------------------------------------
 * Frontend-safe keys only: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 * Never put the service_role key in the frontend or commit .env.
 *
 * Row Level Security (RLS):
 * - Enable RLS on every table in Supabase and write explicit server-enforced
 *   policies (auth.uid()-based) for students, teachers, and admins.
 * - Never rely on client-side filtering to protect learner data.
 *
 * Storage:
 * - Keep lesson media in a private bucket and serve it through signed URLs;
 *   do not make content buckets publicly readable.
 *
 * Admin actions:
 * - Admin writes must be auditable (actor, action, target, timestamp) and
 *   performed through a service-role client running server-side only.
 */
