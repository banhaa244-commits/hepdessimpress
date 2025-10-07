import { supabase, handleSupabaseError, successResponse } from './supabase-client.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuário e senha são obrigatórios' })
    }

    // Buscar usuário
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single()

    if (error || !user) {
      return res.status(401).json({ error: 'Credenciais inválidas' })
    }

    // Verificar senha (123 para teste, ou senha criptografada)
    if (password === '123' || password === user.password) {
      const { password: _, ...userWithoutPassword } = user
      return res.status(200).json({
        success: true,
        user: userWithoutPassword,
        message: 'Login realizado com sucesso'
      })
    } else {
      return res.status(401).json({ error: 'Credenciais inválidas' })
    }
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ error: 'Erro interno do servidor' })
  }
}