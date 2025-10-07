import { supabase, handleSupabaseError, successResponse } from './supabase-client.js'

export default async function handler(req, res) {
  const { method } = req

  switch (method) {
    case 'GET':
      return getUsers(req, res)
    case 'POST':
      return createUser(req, res)
    case 'PUT':
      return updateUser(req, res)
    case 'DELETE':
      return deleteUser(req, res)
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      return res.status(405).json({ error: `Método ${method} não permitido` })
  }
}

async function getUsers(req, res) {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select(`
        *,
        tickets:user_id (id)
      `)
      .order('name')

    if (error) throw error

    const usersWithTicketCount = users.map(user => ({
      ...user,
      ticket_count: user.tickets.length
    }))

    return res.status(200).json(usersWithTicketCount)
  } catch (error) {
    console.error('Get users error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function createUser(req, res) {
  try {
    const { name, username, email, password, store, role } = req.body

    // Verificar se usuário já existe
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .or(`username.eq.${username},email.eq.${email}`)
      .single()

    if (existingUser) {
      return res.status(409).json({ error: 'Usuário ou email já existe' })
    }

    const { data: user, error } = await supabase
      .from('users')
      .insert([
        {
          name,
          username,
          email,
          password, // Em produção, usar bcrypt
          store,
          role: role || 'user'
        }
      ])
      .select()
      .single()

    if (error) throw error

    return res.status(201).json({
      success: true,
      user_id: user.id,
      message: 'Usuário criado com sucesso'
    })
  } catch (error) {
    console.error('Create user error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.query
    const { name, username, email, password, store, role } = req.body

    if (!id) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' })
    }

    const updateData = { name, username, email, store, role }
    if (password) updateData.password = password

    const { error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Usuário atualizado com sucesso'
    })
  } catch (error) {
    console.error('Update user error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function deleteUser(req, res) {
  try {
    const { id } = req.query

    if (!id) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' })
    }

    // Verificar se é admin
    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', id)
      .single()

    if (user && user.role === 'admin') {
      return res.status(403).json({ error: 'Não é permitido excluir administradores' })
    }

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Usuário excluído com sucesso'
    })
  } catch (error) {
    console.error('Delete user error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}