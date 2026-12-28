import { createClient } from '@supabase/supabase-js'

// Server-only client — uses the Supabase secret key (sb_secret_…), which bypasses RLS.
// Only import this from Server Actions / route handlers, never from client code.
export function supabaseServer() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } }
  )
}
