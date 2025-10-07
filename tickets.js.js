import { supabase, handleSupabaseError, successResponse } from './supabase-client.js'

export default async function handler(req, res) {
  const { method } = req

  switch (method) {
    case 'GET':
      return getTickets(req, res)
    case 'POST':
      return createTicket(req, res)
    case 'PUT':
      return updateTicket(req, res)
    case 'DELETE':
      return deleteTicket(req, res)
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      return res.status(405).json({ error: `Método ${method} não permitido` })
  }
}

async function getTickets(req, res) {
  try {
    const { user_id, status, priority } = req.query
    
    let query = supabase
      .from('tickets')
      .select(`
        *,
        users:user_id (name)
      `)
      .order('created_at', { ascending: false })

    if (user_id) query = query.eq('user_id', user_id)
    if (status && status !== 'all') query = query.eq('status', status)
    if (priority && priority !== 'all') query = query.eq('priority', priority)

    const { data: tickets, error } = await query

    if (error) throw error

    // Buscar histórico para cada ticket
    const ticketsWithHistory = await Promise.all(
      tickets.map(async (ticket) => {
        const { data: history } = await supabase
          .from('ticket_history')
          .select(`
            *,
            users:user_id (name)
          `)
          .eq('ticket_id', ticket.id)
          .order('created_at', { ascending: true })

        return {
          ...ticket,
          user_name: ticket.users.name,
          history: history || []
        }
      })
    )

    return res.status(200).json(ticketsWithHistory)
  } catch (error) {
    console.error('Get tickets error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function createTicket(req, res) {
  try {
    const { title, description, category, priority, user_id, store } = req.body

    if (!title || !description || !category || !priority || !user_id || !store) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' })
    }

    // Criar ticket
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .insert([
        {
          title,
          description,
          category,
          priority,
          user_id,
          store,
          status: 'Open'
        }
      ])
      .select()
      .single()

    if (ticketError) throw ticketError

    // Criar histórico
    const { error: historyError } = await supabase
      .from('ticket_history')
      .insert([
        {
          ticket_id: ticket.id,
          user_id,
          content: 'Chamado criado.'
        }
      ])

    if (historyError) throw historyError

    return res.status(201).json({
      success: true,
      ticket_id: ticket.id,
      message: 'Chamado criado com sucesso'
    })
  } catch (error) {
    console.error('Create ticket error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function updateTicket(req, res) {
  try {
    const { id } = req.query
    const { status, priority, comment, user_id } = req.body

    if (!id) {
      return res.status(400).json({ error: 'ID do ticket é obrigatório' })
    }

    // Atualizar ticket
    const { error: updateError } = await supabase
      .from('tickets')
      .update({ status, priority })
      .eq('id', id)

    if (updateError) throw updateError

    // Adicionar ao histórico se houver comentário
    if (comment) {
      const { error: historyError } = await supabase
        .from('ticket_history')
        .insert([
          {
            ticket_id: id,
            user_id,
            content: `Atualizado: Status para ${status}, Prioridade para ${priority}. Comentário: ${comment}`
          }
        ])

      if (historyError) throw historyError
    }

    return res.status(200).json({
      success: true,
      message: 'Ticket atualizado com sucesso'
    })
  } catch (error) {
    console.error('Update ticket error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}

async function deleteTicket(req, res) {
  try {
    const { id } = req.query

    if (!id) {
      return res.status(400).json({ error: 'ID do ticket é obrigatório' })
    }

    const { error } = await supabase
      .from('tickets')
      .delete()
      .eq('id', id)

    if (error) throw error

    return res.status(200).json({
      success: true,
      message: 'Ticket excluído com sucesso'
    })
  } catch (error) {
    console.error('Delete ticket error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}