import { supabase } from './supabase'

/* ── REVIEWS ── */
export const reviewsService = {
  create: async (data) => {
    const { error } = await supabase
      .from('reviews')
      .insert([data])
    if (error) throw error
    return true
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  getApproved: async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('status', 'Approved')
      .order('created_at', { ascending: false })
      .limit(10)
    if (error) throw error
    return data
  },

  updateStatus: async (id, status) => {
    const { data, error } = await supabase
      .from('reviews')
      .update({ status })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  delete: async (id) => {
    const { error } = await supabase.from('reviews').delete().eq('id', id)
    if (error) throw error
  },

  countUnread: async () => {
    const { count, error } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
    if (error) throw error
    return count
  },

  markAllRead: async () => {
    await supabase.from('reviews').update({ is_read: true }).eq('is_read', false)
  },
}

/* ── STAFF ── */
export const staffService = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('staff')
      .select('id, name, username, email, contact, created_at')
      .order('name')
    if (error) throw error
    return data
  },

  create: async (staffData) => {
    // Save current admin session so we can restore it after signing up the new staff
    const { data: { session: adminSession } } = await supabase.auth.getSession()

    // Use regular signUp — works with anon key unlike admin.createUser
    const { data: authData, error: authErr } = await supabase.auth.signUp({
      email: staffData.email,
      password: staffData.password.padEnd(6, '_'),  // Supabase requires min 6 chars
      options: {
        data: { full_name: staffData.name, role: 'staff' },
      },
    })
    if (authErr) throw authErr
    if (!authData?.user) throw new Error('Failed to create staff account.')

    const staffUserId = authData.user.id

    // Restore admin session so admin stays logged in
    if (adminSession) {
      await supabase.auth.setSession({
        access_token:  adminSession.access_token,
        refresh_token: adminSession.refresh_token,
      })
    }

    // Insert into staff table
    const { data, error } = await supabase
      .from('staff')
      .insert([{
        id:       staffUserId,
        name:     staffData.name,
        username: staffData.username || null,
        email:    staffData.email,
        contact:  staffData.contact || null,
      }])
      .select()
      .single()
    if (error) throw error

    // Set role to staff in profiles table (include username for login lookup)
    await supabase.from('profiles').upsert({
      id:        staffUserId,
      role:      'staff',
      full_name: staffData.name,
      email:     staffData.email,
      username:  staffData.username || null,
    })

    return data
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('staff')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  delete: async (id) => {
    const { error } = await supabase.from('staff').delete().eq('id', id)
    if (error) throw error
  },

  getSalesReports: async () => {
    const { data, error } = await supabase
      .from('sales_reports')
      .select('*, staff(name)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  submitReport: async (reportData) => {
    const { data, error } = await supabase
      .from('sales_reports')
      .insert([reportData])
      .select()
      .single()
    if (error) throw error
    return data
  },
}

/* ── CAFE SETTINGS ── */
export const settingsService = {
  getCafeStatus: async () => {
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'cafe_open')
      .single()
    if (error) return true
    return data?.value === 'true' || data?.value === true
  },

  setCafeStatus: async (isOpen) => {
    const { error } = await supabase
      .from('settings')
      .upsert({ key: 'cafe_open', value: String(isOpen) })
    if (error) throw error
  },

  subscribeToCafeStatus: (callback) => {
    return supabase
      .channel('settings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, callback)
      .subscribe()
  },
}
