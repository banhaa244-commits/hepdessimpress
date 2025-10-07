import { supabase, handleSupabaseError, successResponse } from './supabase-client.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  try {
    // Estatísticas gerais
    const { data: tickets, error: ticketsError } = await supabase
      .from('tickets')
      .select('status, priority, created_at')

    if (ticketsError) throw ticketsError

    const total_tickets = tickets.length
    const open_tickets = tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length
    const closed_tickets = tickets.filter(t => t.status === 'Closed').length
    
    const sla_expired = tickets.filter(t => {
      const created = new Date(t.created_at)
      const now = new Date()
      const diffHours = (now - created) / (1000 * 60 * 60)
      return (t.status === 'Open' || t.status === 'In Progress') && 
             t.priority === 'High' && 
             diffHours >= 24
    }).length

    // Agrupar por status
    const statusCounts = tickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1
      return acc
    }, {})

    // Agrupar por categoria
    const { data: categoriesData } = await supabase
      .from('tickets')
      .select('category')

    const categoryCounts = categoriesData.reduce((acc, ticket) => {
      acc[ticket.category] = (acc[ticket.category] || 0) + 1
      return acc
    }, {})

    // Agrupar por prioridade
    const priorityCounts = tickets.reduce((acc, ticket) => {
      acc[ticket.priority] = (acc[ticket.priority] || 0) + 1
      return acc
    }, {})

    return res.status(200).json({
      stats: {
        total_tickets,
        open_tickets,
        closed_tickets,
        sla_expired
      },
      status: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
      categories: Object.entries(categoryCounts).map(([category, count]) => ({ category, count })),
      priorities: Object.entries(priorityCounts).map(([priority, count]) => ({ priority, count }))
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return res.status(500).json(handleSupabaseError(error))
  }
}