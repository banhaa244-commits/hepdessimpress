import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// Helper functions
export const handleSupabaseError = (error) => {
  console.error('Supabase Error:', error)
  return {
    error: true,
    message: error.message,
    details: error.details
  }
}

export const successResponse = (data) => ({
  success: true,
  data
})