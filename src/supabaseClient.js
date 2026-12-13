
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL

const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY

// Customer authentication client
export const customerSupabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      storageKey: 'dnd_customer_auth',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
)

// Admin authentication client
export const adminSupabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      storageKey: 'dnd_admin_auth',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  }
)

// Backward compatibility:
// Existing imports of supabase will use the customer client.
export const supabase = customerSupabase

// Test customer Supabase connection
export async function testSupabaseConnection() {
  const { data, error } = await customerSupabase
    .from('rooms')
    .select('*')
    .limit(1)

  if (error) {
    console.error('Supabase test failed:', error.message)
    return
  }

  console.log('Supabase test successful:', data)
}
