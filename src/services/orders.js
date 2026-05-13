import { supabase } from './supabase'

export const ordersService = {
  // Place a new order (customer)
  create: async (orderData, items) => {
    // Insert order
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single()
    if (orderErr) throw orderErr

    // Insert order items
    const orderItems = items.map(item => ({
      order_id:   order.id,
      product_id: item.id,
      product_name: item.name,
      price:      item.price,
      quantity:   item.quantity,
      subtotal:   item.price * item.quantity,
    }))
    const { error: itemsErr } = await supabase.from('order_items').insert(orderItems)
    if (itemsErr) throw itemsErr

    // Deduct stock for each product
    for (const item of items) {
      await supabase.rpc('deduct_stock', { product_id: item.id, qty: item.quantity })
    }

    return order
  },

  // Track order by order_number (public)
  track: async (orderNumber) => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber)
      .single()
    if (error) throw error
    return data
  },

  // Fetch all orders (admin/staff)
  getAll: async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  // Get order by id (admin/staff)
  getById: async (id) => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  // Update order status (admin/staff)
  updateStatus: async (id, status) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Mark all orders as read (admin)
  markAllRead: async () => {
    const { error } = await supabase
      .from('orders')
      .update({ is_read: true })
      .eq('is_read', false)
    if (error) throw error
  },

  // Count unread orders (admin notifications)
  countUnread: async () => {
    const { count, error } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
    if (error) throw error
    return count
  },

  // Revenue stats
  getRevenueStats: async () => {
    const today = new Date().toISOString().split('T')[0]
    const weekStart = new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0]
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

    const [todayRes, weekRes, monthRes] = await Promise.all([
      supabase.from('orders').select('total_amount').eq('status', 'Completed').gte('created_at', today),
      supabase.from('orders').select('total_amount').eq('status', 'Completed').gte('created_at', weekStart),
      supabase.from('orders').select('total_amount').eq('status', 'Completed').gte('created_at', monthStart),
    ])

    const sum = rows => (rows || []).reduce((a, r) => a + Number(r.total_amount), 0)
    return {
      today: sum(todayRes.data),
      week:  sum(weekRes.data),
      month: sum(monthRes.data),
    }
  },

  // Daily revenue for past 7 days (chart data)
  getDailyRevenue: async () => {
    const since = new Date(Date.now() - 6 * 86400000).toISOString()
    const { data, error } = await supabase
      .from('orders')
      .select('created_at, total_amount')
      .neq('status', 'Cancelled')
      .gte('created_at', since)
    if (error) throw error

    // Group by day
    const byDay = {}
    for (const order of data) {
      const day = order.created_at.split('T')[0]
      byDay[day] = (byDay[day] || 0) + Number(order.total_amount)
    }
    return Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, revenue]) => ({ day, revenue }))
  },

  // Subscribe to new orders (realtime)
  subscribeToOrders: (callback) => {
    return supabase
      .channel('orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, callback)
      .subscribe()
  },
}
