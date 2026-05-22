import { supabase } from './supabase'

const SEED_PRODUCTS = [
  { name: 'Americano',             description: 'Classic espresso with hot water',                 price: 85,  category: 'Hot Coffees',       stock: 50, featured: true,  image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b3f7?w=500&h=500&fit=crop' },
  { name: 'Café Latte',            description: 'Smooth espresso with steamed milk',               price: 95,  category: 'Hot Coffees',       stock: 45, featured: true,  image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&h=500&fit=crop' },
  { name: 'Cappuccino',            description: 'Rich espresso with frothed milk foam',            price: 95,  category: 'Hot Coffees',       stock: 40, featured: false, image_url: 'https://images.unsplash.com/photo-1572442694455-92f0e91b12e0?w=500&h=500&fit=crop' },
  { name: 'Espresso',              description: 'Pure, concentrated espresso shot',                price: 75,  category: 'Hot Coffees',       stock: 60, featured: false, image_url: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&h=500&fit=crop' },
  { name: 'Vanilla Latte',         description: 'Classic latte with a hint of vanilla',            price: 100, category: 'Hot Coffees',       stock: 35, featured: false, image_url: 'https://images.unsplash.com/photo-1579992357154-faf4bde95b3d?w=500&h=500&fit=crop' },
  { name: 'Iced Coffee',           description: 'Cold brewed coffee poured over ice',              price: 90,  category: 'Iced Coffees',      stock: 50, featured: false, image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500&h=500&fit=crop' },
  { name: 'Iced Vanilla Latte',    description: 'Vanilla-flavored iced latte with milk',           price: 100, category: 'Iced Coffees',      stock: 45, featured: true,  image_url: 'https://images.unsplash.com/photo-1579192181049-ed5157637187?w=500&h=500&fit=crop' },
  { name: 'Iced Caramel Macchiato','description': 'Caramel drizzle over iced espresso and milk',  price: 115, category: 'Iced Coffees',      stock: 40, featured: true,  image_url: 'https://images.unsplash.com/photo-1576088160550-2173dba999ef?w=500&h=500&fit=crop' },
  { name: 'Hazelnut Iced Coffee',  description: 'Hazelnut-infused cold coffee over ice',           price: 105, category: 'Iced Coffees',      stock: 30, featured: false, image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&h=500&fit=crop' },
  { name: 'Cold Brew',             description: 'Smooth, slow-steeped cold brew concentrate',      price: 95,  category: 'Iced Coffees',      stock: 35, featured: false, image_url: 'https://images.unsplash.com/photo-1599639957043-966dda2b37f4?w=500&h=500&fit=crop' },
  { name: 'Dark Mocha',            description: 'Rich dark chocolate and espresso blend',           price: 110, category: 'Specialty Coffees', stock: 35, featured: true,  image_url: 'https://images.unsplash.com/photo-1578432556433-a231fce2f5d8?w=500&h=500&fit=crop' },
  { name: 'Boholano Brew',         description: 'Our signature local Bohol coffee blend',           price: 120, category: 'Specialty Coffees', stock: 25, featured: true,  image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&h=500&fit=crop' },
  { name: 'Spanish Latte',         description: 'Creamy condensed milk with espresso',              price: 115, category: 'Specialty Coffees', stock: 30, featured: false, image_url: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=500&h=500&fit=crop' },
  { name: 'Matcha Fusion',         description: 'Japanese matcha green tea with espresso',          price: 125, category: 'Specialty Coffees', stock: 20, featured: false, image_url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500&h=500&fit=crop' },
  { name: 'Caramel Latte',         description: 'Velvety latte with rich caramel syrup',            price: 110, category: 'Specialty Coffees', stock: 30, featured: false, image_url: 'https://images.unsplash.com/photo-1576088160550-2173dba999ef?w=500&h=500&fit=crop' },
  { name: 'Blueberry Muffin',      description: 'Freshly baked with real blueberries',              price: 65,  category: 'Pastries',          stock: 20, featured: false, image_url: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=500&h=500&fit=crop' },
  { name: 'Choco Croissant',       description: 'Flaky buttery croissant with chocolate filling',   price: 75,  category: 'Pastries',          stock: 15, featured: false, image_url: 'https://images.unsplash.com/photo-1530519387789-4c1017266635?w=500&h=500&fit=crop' },
  { name: 'Cinnamon Roll',         description: 'Warm roll with cinnamon and cream cheese glaze',   price: 80,  category: 'Pastries',          stock: 15, featured: false, image_url: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=500&h=500&fit=crop' },
  { name: 'Classic Donut',         description: 'Glazed ring donut made fresh daily',               price: 55,  category: 'Pastries',          stock: 25, featured: false, image_url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&h=500&fit=crop' },
  { name: 'Cheese Danish',         description: 'Flaky pastry filled with sweet cream cheese',      price: 70,  category: 'Pastries',          stock: 18, featured: false, image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&h=500&fit=crop' },
  { name: 'Mango Cheesecake',      description: 'Creamy cheesecake with fresh mango topping',       price: 95,  category: 'Pastries',          stock: 12, featured: false, image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&h=500&fit=crop' },
  { name: 'Cream Puff',            description: 'Light choux pastry filled with whipped cream',     price: 60,  category: 'Pastries',          stock: 20, featured: false, image_url: 'https://images.unsplash.com/photo-1488477181228-c2b6ab85f225?w=500&h=500&fit=crop' },
  { name: 'Empanada',              description: 'Crispy local pastry with savory filling',           price: 45,  category: 'Pastries',          stock: 30, featured: false, image_url: 'https://images.unsplash.com/photo-1604467794349-0b74285de7e7?w=500&h=500&fit=crop' },
  { name: 'Mocha Cookie',          description: 'Soft baked mocha-flavored chocolate cookie',        price: 50,  category: 'Pastries',          stock: 30, featured: false, image_url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&h=500&fit=crop' },
]

export const productsService = {
    // Fetch all products — auto-seeds the DB if the table is empty
    getAll: async() => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('category', { ascending: true })
            .order('name', { ascending: true })
        if (error) throw error

        // If no products exist yet, insert the seed data and return it
        if (!data || data.length === 0) {
            const { data: seeded, error: seedError } = await supabase
                .from('products')
                .insert(SEED_PRODUCTS)
                .select()
            if (seedError) {
                console.warn('Could not seed products:', seedError.message)
                return data || []
            }
            return (seeded || []).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
        }

        return data
    },

    // Fetch featured products (by name or flag)
    getFeatured: async() => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('featured', true)
            .limit(4)
        if (error) throw error
        return data
    },

    // Fetch by category
    getByCategory: async(category) => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('category', category)
            .order('name')
        if (error) throw error
        return data
    },

    // Get single product
    getById: async(id) => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single()
        if (error) throw error
        return data
    },

    // Create product (admin)
    create: async(product) => {
        const { data, error } = await supabase
            .from('products')
            .insert([product])
            .select()
            .single()
        if (error) throw error
        return data
    },

    // Update product (admin)
    update: async(id, updates) => {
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
    delete: async(id) => {
        const { error } = await supabase.from('products').delete().eq('id', id)
        if (error) throw error
    },

    remove: async function(id) {
        return this.delete(id)
    },

    // Upload product image to Supabase Storage
    uploadImage: async(file, fileName) => {
        const { data, error } = await supabase.storage
            .from('product-images')
            .upload(fileName, file, { upsert: true })
        if (error) throw error
        const { data: publicUrlData } = supabase.storage
            .from('product-images')
            .getPublicUrl(data.path)
        if (!publicUrlData?.publicUrl) {
            throw new Error('Could not get public URL for uploaded product image.')
        }
        return publicUrlData.publicUrl
    },
}