
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
)
export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .limit(1)

  if (error) {
    console.error('Supabase test failed:', error.message)
    return
  }

  console.log('Supabase test successful:', data)
}