import { supabase } from './supabase'

const SEED_PRODUCTS = [
  { name: 'Café Americano',        description: 'Classic espresso with hot water',                price: 85,  category: 'Coffee',      stock: 50, featured: true  },
  { name: 'Café Latte',            description: 'Smooth espresso with steamed milk',              price: 95,  category: 'Coffee',      stock: 45, featured: true  },
  { name: 'Cappuccino',            description: 'Rich espresso with frothed milk foam',           price: 95,  category: 'Coffee',      stock: 40, featured: false },
  { name: 'Caramel Macchiato',     description: 'Vanilla, espresso & caramel drizzle',           price: 110, category: 'Coffee',      stock: 35, featured: true  },
  { name: 'Iced Americano',        description: 'Cold water espresso over ice',                  price: 90,  category: 'Iced Coffee', stock: 50, featured: false },
  { name: 'Iced Latte',            description: 'Espresso, milk & ice',                          price: 100, category: 'Iced Coffee', stock: 45, featured: false },
  { name: 'Iced Caramel Latte',    description: 'Caramel-infused iced latte',                    price: 115, category: 'Iced Coffee', stock: 40, featured: true  },
  { name: 'Chocolate Chip Muffin', description: 'Freshly baked with Belgian chocolate chips',    price: 65,  category: 'Pastry',      stock: 20, featured: false },
  { name: 'Butter Croissant',      description: 'Flaky, buttery French-style croissant',         price: 75,  category: 'Pastry',      stock: 15, featured: false },
  { name: 'Club Sandwich',         description: 'Triple-decker with chicken, egg & vegetables',  price: 130, category: 'Snacks',      stock: 20, featured: false },
]

export const productsService = {
  // Fetch all products — auto-seeds the DB if the table is empty
  getAll: async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('category', { ascending: true })
      .order('name', { ascending: true })
    if (error) throw error

    // If no products exist yet, insert the seed data and return it
    if (data.length === 0) {
      const { data: seeded, error: seedError } = await supabase
        .from('products')
        .insert(SEED_PRODUCTS)
        .select()
      if (seedError) {
        console.warn('Could not seed products:', seedError.message)
        return data
      }
      return seeded.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
    }

    return data
  },

  // Fetch featured products (by name or flag)
  getFeatured: async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('featured', true)
      .limit(4)
    if (error) throw error
    return data
  },

  // Fetch by category
  getByCategory: async (category) => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .order('name')
    if (error) throw error
    return data
  },

  // Get single product
  getById: async (id) => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  // Create product (admin)
  create: async (product) => {
    const { data, error } = await supabase
      .from('products')
      .insert([product])
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Update product (admin)
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Delete product (admin)
  delete: async (id) => {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw error
  },

  // Upload product image to Supabase Storage
  uploadImage: async (file, fileName) => {
    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(fileName, file, { upsert: true })
    if (error) throw error
    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(data.path)
    return publicUrl
  },
}
