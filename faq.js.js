import { supabase, handleSupabaseError, successResponse } from './supabase-client.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  try {
    const { search } = req.query
    
    let query = supabase
      .from('faq')
      .select('*')
      .order('created_at', { ascending: false })

    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
    }

    const { data: faqs, error } = await query

    if (error) throw error

    return res.status(200).json(faqs)
  } catch (error) {
    console.error('Get FAQ error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}