import { useState, useEffect, useRef } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUpload } from 'react-icons/fi'
import { productsService } from '../../services/products'
import toast from 'react-hot-toast'

const CATEGORIES = ['Hot Coffees', 'Iced Coffees', 'Specialty Coffees', 'Pastries']
const EMPTY_FORM = { name: '', description: '', price: '', category: 'Coffee', stock: '', featured: false, image_url: '' }

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [imageFile,  setImageFile]  = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [search, setSearch] = useState('')
  const fileRef = useRef()

  useEffect(() => { loadProducts() }, [])

  const loadProducts = async () => {
    setLoading(true)
    const data = await productsService.getAll().catch(() => [])
    setProducts(data)
    setLoading(false)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setImageFile(null)
    setImagePreview('')
    setShowForm(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name, description: product.description || '',
      price: product.price, category: product.category,
      stock: product.stock, featured: product.featured || false,
      image_url: product.image_url || '',
    })
    setImageFile(null)
    setImagePreview(product.image_url || '')
    setShowForm(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price || !form.category || form.stock === '') {
      toast.error('Please fill in all required fields.'); return
    }
    if (isNaN(form.price) || Number(form.price) < 0) { toast.error('Invalid price.'); return }
    if (isNaN(form.stock) || Number(form.stock) < 0) { toast.error('Invalid stock.'); return }

    setSubmitting(true)
    try {
      let image_url = form.image_url
      if (imageFile) {
        const fileName = `product-${Date.now()}-${imageFile.name}`
        image_url = await productsService.uploadImage(imageFile, fileName)
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: Number(form.price),
        category: form.category,
        stock: Number(form.stock),
        featured: form.featured,
        image_url: image_url || null,
      }

      if (editing) {
        const updated = await productsService.update(editing.id, payload)
        setProducts(prev => prev.map(p => p.id === editing.id ? updated : p))
        toast.success('Product updated!')
      } else {
        const created = await productsService.create(payload)
        setProducts(prev => [...prev, created])
        toast.success('Product created!')
      }

      setShowForm(false)
    } catch (err) {
      toast.error(err.message || 'Failed to save product.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await productsService.remove(id)
      setProducts(prev => prev.filter(p => p.id !== id))
      toast.success('Product deleted.')
    } catch {
      toast.error('Failed to delete product.')
    }
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem' }}>Products</h1>
        <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
            className="input-warm" style={{ width: 200, padding: '.4rem .75rem', fontSize: '.78rem' }} />
          <button onClick={openCreate} className="btn-gold" style={{ padding: '.5rem 1.1rem', gap: '.4rem' }}>
            <FiPlus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* Products grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(product => (
            <div key={product.id} className="card-warm" style={{ overflow: 'hidden' }}>
              <div style={{ aspectRatio: '16/9', overflow: 'hidden', background: 'var(--parchment)', position: 'relative' }}>
                <img
                  src={product.image_url || `https://placehold.co/320x180/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}`}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { e.target.src = `https://placehold.co/320x180/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}` }}
                />
                <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4 }}>
                  {product.featured && (
                    <span style={{ background: 'var(--gold)', color: 'var(--ink)', padding: '2px 6px', fontSize: '.55rem', letterSpacing: '.12em', textTransform: 'uppercase' }}>
                      Featured
                    </span>
                  )}
                  <span style={{
                    background: product.stock > 5 ? 'rgba(34,197,94,.85)' : product.stock > 0 ? 'rgba(251,146,60,.85)' : 'rgba(239,68,68,.85)',
                    color: '#fff', padding: '2px 6px', fontSize: '.55rem', letterSpacing: '.1em',
                  }}>
                    {product.stock} in stock
                  </span>
                </div>
              </div>
              <div style={{ padding: '1rem' }}>
                <p style={{ fontSize: '.6rem', color: 'var(--text-faint)', letterSpacing: '.14em', textTransform: 'uppercase', marginBottom: '.25rem' }}>{product.category}</p>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600, marginBottom: '.3rem' }}>{product.name}</h3>
                {product.description && (
                  <p style={{ fontSize: '.76rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '.75rem' }}>
                    {product.description.length > 60 ? product.description.slice(0, 60) + '…' : product.description}
                  </p>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: 'var(--bronze)', fontWeight: 600 }}>
                    ₱{Number(product.price).toFixed(2)}
                  </span>
                  <div style={{ display: 'flex', gap: '.4rem' }}>
                    <button onClick={() => openEdit(product)}
                      style={{ padding: '.35rem .65rem', border: '1px solid rgba(160,105,42,.25)', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>
                      <FiEdit2 size={13} />
                    </button>
                    <button onClick={() => handleDelete(product.id, product.name)}
                      style={{ padding: '.35rem .65rem', border: '1px solid rgba(239,68,68,.2)', background: 'transparent', cursor: 'pointer', color: '#ef4444' }}>
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-faint)' }}>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', marginBottom: '.5rem' }}>No products found.</p>
              <button onClick={openCreate} className="btn-gold" style={{ marginTop: '1rem' }}>Add Your First Product</button>
            </div>
          )}
        </div>
      )}

      {/* ── FORM MODAL ── */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 500,
          background: 'rgba(13,9,5,.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem',
        }} onClick={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div style={{
            background: 'var(--warm-white)',
            width: '100%', maxWidth: 560,
            maxHeight: '90vh', overflowY: 'auto',
            border: '1px solid rgba(160,105,42,.15)',
            padding: '2rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem' }}>
                {editing ? 'Edit Product' : 'New Product'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)' }}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Image upload */}
              <div>
                <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
                  Product Image
                </label>
                <div
                  onClick={() => fileRef.current.click()}
                  style={{
                    border: '2px dashed rgba(160,105,42,.3)', padding: '1.5rem',
                    textAlign: 'center', cursor: 'pointer',
                    background: 'rgba(201,168,76,.03)',
                    transition: 'border-color .2s',
                    position: 'relative', overflow: 'hidden',
                  }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" style={{ maxHeight: 140, maxWidth: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div>
                      <FiUpload size={24} style={{ color: 'var(--text-faint)', marginBottom: '.5rem' }} />
                      <p style={{ fontSize: '.78rem', color: 'var(--text-faint)' }}>Click to upload image (max 5MB)</p>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                </div>
                {!imageFile && (
                  <input value={form.image_url} onChange={e => { setForm(p => ({ ...p, image_url: e.target.value })); setImagePreview(e.target.value) }}
                    className="input-warm" placeholder="Or paste image URL…" style={{ marginTop: '.5rem', fontSize: '.78rem' }} />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Name *</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-warm" placeholder="Product name" required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Category *</label>
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-warm">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Price (₱) *</label>
                  <input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} className="input-warm" placeholder="0.00" required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Stock *</label>
                  <input type="number" min="0" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} className="input-warm" placeholder="0" required />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>Description</label>
                  <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    className="input-warm" placeholder="Short description…" rows={3} maxLength={400} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.featured} onChange={e => setForm(p => ({ ...p, featured: e.target.checked }))}
                      style={{ accentColor: 'var(--gold)', width: 16, height: 16 }} />
                    <span style={{ fontSize: '.82rem', color: 'var(--text-body)' }}>Feature on homepage</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-gold" style={{ opacity: submitting ? .6 : 1 }}>
                  {submitting ? 'Saving…' : editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
