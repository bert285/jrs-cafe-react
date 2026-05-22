import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiStar, FiClock, FiMapPin } from 'react-icons/fi'
import { productsService } from '../../services/products'
import { reviewsService, settingsService } from '../../services/api'
import { useCart } from '../../context/CartContext'
import toast from 'react-hot-toast'

function useIsMobile() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

export default function HomePage() {
  const isMobile = useIsMobile()
  const [featured, setFeatured]     = useState([])
  const [reviews,  setReviews]      = useState([])
  const [cafeOpen, setCafeOpen]     = useState(true)
  const [loading,  setLoading]      = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    Promise.all([
      productsService.getFeatured().catch(() => []),
      reviewsService.getApproved().catch(() => []),
      settingsService.getCafeStatus().catch(() => true),
    ]).then(([f, r, open]) => {
      setFeatured(f.slice(0, 4))
      setReviews(r.slice(0, 3))
      setCafeOpen(open)
    }).finally(() => setLoading(false))
  }, [])

  const handleAddToCart = (product) => {
    if (!cafeOpen) { toast.error('The cafe is currently closed.'); return }
    addItem(product)
    toast.success(`${product.name} added to cart!`)
  }

  return (
    <div className="page-enter">
      {/* ── CAFE CLOSED BANNER ── */}
      {!cafeOpen && (
        <div style={{
          background: 'var(--umber)', color: 'var(--gold-light)',
          textAlign: 'center', padding: '.75rem 1rem',
          fontSize: '.78rem', letterSpacing: '.12em', textTransform: 'uppercase',
        }}>
          ☕ We're currently closed — check back soon!
        </div>
      )}

      {/* ── HERO ── */}
      <section style={{
        minHeight: '92vh',
        background: 'linear-gradient(160deg, var(--ink) 0%, var(--deep) 50%, #2a1508 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? '4rem 1rem 3rem' : '6rem 1.5rem 4rem',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative ring */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, height: 600,
          border: '1px solid rgba(201,168,76,.06)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 900, height: 900,
          border: '1px solid rgba(201,168,76,.03)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 760, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          {/* Eyebrow */}
          <p style={{
            fontSize: '.65rem', letterSpacing: '.35em', textTransform: 'uppercase',
            color: 'var(--gold)', marginBottom: '1.5rem',
            display: 'inline-flex', alignItems: 'center', gap: '.75rem',
          }}>
            <span style={{ width: 32, height: 1, background: 'var(--gold)' }} />
            Welcome to Calape's Finest
            <span style={{ width: 32, height: 1, background: 'var(--gold)' }} />
          </p>

          {/* Headline */}
          <h1 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 'clamp(3rem, 8vw, 6.5rem)',
            fontWeight: 300,
            color: 'var(--warm-white)',
            lineHeight: 1.05,
            marginBottom: '1.5rem',
            letterSpacing: '-.02em',
          }}>
            Every Cup
            <br />
            <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Tells a Story</em>
          </h1>

          <p style={{
            fontSize: 'clamp(.9rem, 2vw, 1.05rem)',
            color: 'rgba(253,250,244,.55)',
            lineHeight: 1.8,
            maxWidth: 480,
            margin: '0 auto 2.5rem',
            fontWeight: 300,
          }}>
            Handcrafted coffees, artisan pastries, and warm hospitality —
            right in the heart of Calape.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/menu">
              <button className="btn-gold" style={{ minWidth: 160 }}>
                Explore Menu <FiArrowRight />
              </button>
            </Link>
            <Link to="/reserve">
              <button className="btn-outline" style={{ minWidth: 160 }}>
                Reserve a Table
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── INFO STRIP ── */}
      <section style={{
        background: 'var(--umber)',
        padding: '1.25rem 1.5rem',
        display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap',
      }}>
        {[
          { icon: FiClock,  text: 'Open 7AM – 9PM Daily' },
          { icon: FiMapPin, text: 'Calape, Bohol, Philippines' },
          { icon: FiStar,   text: 'Dine-in · Pickup · Delivery' },
        ].map(({ icon: Icon, text }) => (
          <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <Icon size={14} style={{ color: 'var(--gold)' }} />
            <span style={{ fontSize: '.72rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
              {text}
            </span>
          </div>
        ))}
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>
            House Favourites
          </p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, color: 'var(--ink)' }}>
            Featured Selections
          </h2>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {featured.map(product => (
              <ProductCard key={product.id} product={product} onAdd={() => handleAddToCart(product)} cafeOpen={cafeOpen} />
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link to="/menu">
            <button className="btn-outline">View Full Menu <FiArrowRight /></button>
          </Link>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      {reviews.length > 0 && (
        <section style={{ padding: '4rem 1.5rem', background: 'var(--ink)' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '.65rem', letterSpacing: '.3em', color: 'var(--bronze)', textTransform: 'uppercase', marginBottom: '.75rem' }}>
                What People Say
              </p>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, color: 'var(--vellum)' }}>
                Guest Reviews
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {reviews.map(review => (
                <div key={review.id} className="card-warm" style={{ padding: '1.5rem', background: 'rgba(253,250,244,.04)', border: '1px solid rgba(201,168,76,.12)' }}>
                  <div style={{ display: 'flex', gap: '.25rem', marginBottom: '.75rem' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FiStar key={i} size={13} fill={i < review.rating ? 'var(--gold)' : 'none'} stroke="var(--gold)" />
                    ))}
                  </div>
                  <p style={{ fontSize: '.88rem', color: 'rgba(253,250,244,.7)', lineHeight: 1.7, marginBottom: '1rem', fontStyle: 'italic' }}>
                    "{review.comment}"
                  </p>
                  <p style={{ fontSize: '.72rem', color: 'var(--gold)', letterSpacing: '.1em' }}>
                    — {review.guest_name}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/review">
                <button className="btn-outline">Leave a Review</button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section style={{
        padding: '6rem 1.5rem',
        background: 'linear-gradient(135deg, var(--vellum), var(--parchment))',
        textAlign: 'center',
      }}>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 300, marginBottom: '1rem' }}>
          Ready for your next cup?
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '.95rem' }}>
          Order online, reserve a table, or just drop by.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/order"><button className="btn-gold">Order Now</button></Link>
          <Link to="/reserve"><button className="btn-dark">Book a Table</button></Link>
        </div>
      </section>
    </div>
  )
}

/* ── Product Card ── */
function ProductCard({ product, onAdd, cafeOpen }) {
  const imgSrc = product.image_url || `https://placehold.co/400x300/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}`

  return (
    <div className="card-warm" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ aspectRatio: '4/3', overflow: 'hidden', position: 'relative' }}>
        <img
          src={imgSrc}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s ease' }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.04)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          onError={e => { e.target.src = `https://placehold.co/400x300/f7f0e3/a0692a?text=${encodeURIComponent(product.name)}` }}
        />
        {product.stock === 0 && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(13,9,5,.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: 'var(--gold-light)', fontSize: '.72rem', letterSpacing: '.2em', textTransform: 'uppercase' }}>
              Sold Out
            </span>
          </div>
        )}
        <div style={{
          position: 'absolute', top: '.75rem', left: '.75rem',
          background: 'var(--umber)',
          color: 'var(--gold-light)',
          padding: '.2rem .6rem',
          fontSize: '.6rem', letterSpacing: '.15em', textTransform: 'uppercase',
        }}>
          {product.category}
        </div>
      </div>

      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', fontWeight: 600, marginBottom: '.4rem' }}>
          {product.name}
        </h3>
        {product.description && (
          <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '.75rem', flex: 1 }}>
            {product.description.length > 80 ? product.description.slice(0, 80) + '…' : product.description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: 'var(--bronze)', fontWeight: 600 }}>
            ₱{Number(product.price).toFixed(2)}
          </span>
          <button
            onClick={onAdd}
            disabled={product.stock === 0 || !cafeOpen}
            className="btn-gold"
            style={{ padding: '.4rem .9rem', fontSize: '.65rem', opacity: (product.stock === 0 || !cafeOpen) ? .4 : 1 }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  )
}
