import { useState, useEffect, useMemo } from 'react'
import { FiSearch } from 'react-icons/fi'
import { productsService } from '../../services/products'
import { settingsService } from '../../services/api'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Hot Coffees', 'Iced Coffees', 'Specialty Coffees', 'Pastries']

// Seed products — shown when the database returns no results
const SEED_PRODUCTS = [
  { id: 's1',  name: 'Americano',            description: 'Classic espresso with hot water',                price: 85,  category: 'Hot Coffees',       stock: 50, featured: true  },
  { id: 's2',  name: 'Café Latte',           description: 'Smooth espresso with steamed milk',              price: 95,  category: 'Hot Coffees',       stock: 45, featured: true  },
  { id: 's3',  name: 'Cappuccino',           description: 'Rich espresso with frothed milk foam',           price: 95,  category: 'Hot Coffees',       stock: 40, featured: false },
  { id: 's4',  name: 'Espresso',             description: 'Pure, concentrated espresso shot',               price: 75,  category: 'Hot Coffees',       stock: 35, featured: false },
  { id: 's5',  name: 'Iced Coffee',          description: 'Cold brewed coffee over ice',                   price: 90,  category: 'Iced Coffees',     stock: 50, featured: false },
  { id: 's6',  name: 'Iced Vanilla Latte',   description: 'Vanilla-flavored iced latte',                   price: 100, category: 'Iced Coffees',     stock: 45, featured: true  },
  { id: 's7',  name: 'Iced Caramel Macchiato','description': 'Caramel drizzle over iced espresso & milk',  price: 115, category: 'Iced Coffees',     stock: 40, featured: true  },
  { id: 's8',  name: 'Hazelnut Iced Coffee', description: 'Hazelnut-infused cold coffee',                  price: 105, category: 'Iced Coffees',     stock: 30, featured: false },
  { id: 's9',  name: 'Dark Mocha',           description: 'Rich dark chocolate espresso blend',             price: 110, category: 'Specialty Coffees', stock: 35, featured: true  },
  { id: 's10', name: 'Boholano Brew',        description: 'Our signature local coffee blend',               price: 120, category: 'Specialty Coffees', stock: 25, featured: true  },
  { id: 's11', name: 'Spanish Latte',        description: 'Creamy condensed milk espresso',                 price: 115, category: 'Specialty Coffees', stock: 30, featured: false },
  { id: 's12', name: 'Matcha Fusion',        description: 'Matcha green tea with espresso',                 price: 125, category: 'Specialty Coffees', stock: 20, featured: false },
  { id: 's13', name: 'Blueberry Muffin',     description: 'Freshly baked with real blueberries',            price: 65,  category: 'Pastries',          stock: 20, featured: false },
  { id: 's14', name: 'Choco Croissant',      description: 'Flaky croissant with chocolate filling',         price: 75,  category: 'Pastries',          stock: 15, featured: false },
  { id: 's15', name: 'Cinnamon Roll',        description: 'Warm cinnamon roll with cream cheese glaze',     price: 80,  category: 'Pastries',          stock: 15, featured: false },
  { id: 's16', name: 'Classic Donut',        description: 'Glazed ring donut, fresh daily',                 price: 55,  category: 'Pastries',          stock: 25, featured: false },
]

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

export default function MenuPage() {
  const isMobile = useIsMobile()
  const { user } = useAuth()
  const [products,  setProducts]  = useState([])
  const [category,  setCategory]  = useState('All')
  const [search,    setSearch]    = useState('')
  const [cafeOpen,  setCafeOpen]  = useState(true)
  const [loading,   setLoading]   = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    Promise.all([
      productsService.getAll(),
      settingsService.getCafeStatus().catch(() => true),
    ]).then(([p, open]) => {
      // If DB has products use them; otherwise fall back to seed data
      setProducts(p && p.length > 0 ? p : SEED_PRODUCTS)
      setCafeOpen(open)
    }).catch(() => {
      // Network/auth error — still show seed products
      setProducts(SEED_PRODUCTS)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return products.filter(p => {
      const catMatch = category === 'All' || p.category === category
      const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase())
      return catMatch && searchMatch
    })
  }, [products, category, search])

  const handleAdd = (product) => {
    if (!cafeOpen) { toast.error('The cafe is currently closed.'); return }
    if (product.stock === 0) { toast.error('This item is out of stock.'); return }
    addItem(product)
    toast.success(`${product.name} added!`)
  }

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      {/* Header */}
      <section style={{
        background: 'linear-gradient(160deg, var(--ink) 0%, var(--umber) 100%)',
        padding: isMobile ? '4rem 1rem 2.5rem' : '5rem 1.5rem 3.5rem',
        textAlign: 'center',
      }}>
        <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>
          Our Offerings
        </p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 300, color: 'var(--warm-white)' }}>
          The Full Menu
        </h1>
      </section>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '1.5rem 1rem' : '2.5rem 1.5rem' }}>
        {/* Search + Filters */}
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap: '.75rem', marginBottom: '2rem', alignItems: isMobile ? 'stretch' : 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <FiSearch size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
            <input
              type="text"
              placeholder="Search menu…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-warm"
              style={{ paddingLeft: 36 }}
            />
          </div>

          {/* Category pills */}
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  padding: '.35rem .9rem',
                  fontSize: '.7rem', letterSpacing: '.12em', textTransform: 'uppercase',
                  border: '1px solid',
                  borderColor: category === cat ? 'var(--gold)' : 'rgba(160,105,42,.25)',
                  background: category === cat ? 'var(--gold)' : 'transparent',
                  color: category === cat ? 'var(--ink)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all .2s',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Closed notice */}
        {!cafeOpen && (
          <div style={{
            background: 'rgba(160,105,42,.1)', border: '1px solid rgba(160,105,42,.2)',
            padding: '1rem 1.25rem', marginBottom: '1.5rem',
            fontSize: '.82rem', color: 'var(--bronze)',
          }}>
            ☕ We're currently closed. Browse our menu, but orders are paused until we reopen.
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-faint)' }}>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem' }}>No items found.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {filtered.map(product => (
              <MenuCard key={product.id} product={product} onAdd={() => handleAdd(product)} cafeOpen={cafeOpen} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MenuCard({ product, onAdd, cafeOpen }) {
  const imgSrc = product.image_url || `https://placehold.co/400x300/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}`
  const outOfStock = product.stock === 0
  const disabled = outOfStock || !cafeOpen

  return (
    <div className="card-warm" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ aspectRatio: '16/10', overflow: 'hidden', position: 'relative' }}>
        <img
          src={imgSrc}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s ease' }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          onError={e => { e.target.src = `https://placehold.co/400x300/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}` }}
        />
        {outOfStock && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(13,9,5,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'var(--gold-light)', fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' }}>Out of Stock</span>
          </div>
        )}
        <span style={{
          position: 'absolute', top: 8, left: 8,
          background: 'rgba(13,9,5,.7)', backdropFilter: 'blur(4px)',
          color: 'var(--gold-light)',
          padding: '2px 8px', fontSize: '.58rem', letterSpacing: '.14em', textTransform: 'uppercase',
        }}>
          {product.category}
        </span>
      </div>

      <div style={{ padding: '1.1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 600 }}>{product.name}</h3>
        {product.description && (
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', lineHeight: 1.6, flex: 1 }}>
            {product.description.length > 90 ? product.description.slice(0, 90) + '…' : product.description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '.5rem' }}>
          <div>
            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', color: 'var(--bronze)', fontWeight: 600 }}>
              ₱{Number(product.price).toFixed(2)}
            </span>
            <span style={{ fontSize: '.65rem', color: 'var(--text-faint)', marginLeft: '.5rem' }}>
              {outOfStock ? 'Sold out' : `${product.stock} left`}
            </span>
          </div>
          <button
            onClick={onAdd}
            disabled={disabled}
            className="btn-gold"
            style={{ padding: '.35rem .85rem', fontSize: '.62rem', opacity: disabled ? .4 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
