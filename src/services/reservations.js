import { supabase } from './supabase'

export const reservationsService = {
  // Create reservation (public)
  create: async (data) => {
    const { data: res, error } = await supabase
      .from('reservations')
      .insert([data])
      .select()
      .single()
    if (error) throw error
    return res
  },

  // Get all reservations (admin)
  getAll: async () => {
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: true })
      .order('reservation_time', { ascending: true })
    if (error) throw error
    return data
  },

  // Update reservation status (admin)
  updateStatus: async (id, status) => {
    const { data, error } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Delete reservation (admin)
  delete: async (id) => {
    const { error } = await supabase.from('reservations').delete().eq('id', id)
    if (error) throw error
  },

  // Count unread
  countUnread: async () => {
    const { count, error } = await supabase
      .from('reservations')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
    if (error) throw error
    return count
  },

  // Mark all read
  markAllRead: async () => {
    await supabase.from('reservations').update({ is_read: true }).eq('is_read', false)
  },
}
