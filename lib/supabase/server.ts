import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

// Next.js 16: cookies() is async — must await
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component — setAll called from a read-only context, safe to ignore
          }
        },
      },
    }
  )
}

/**
 * Service-role client for API routes that bypass RLS.
 *
 * Uses the plain @supabase/supabase-js client — no cookie store,
 * no session context, no SSR wrapper. Service-role access is entirely
 * server-to-server and must never be tied to the user's session.
 *
 * Kept async for consistent call-site ergonomics with createClient().
 */
export async function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        // Disable automatic session persistence — this is a server-only client
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  )
}

