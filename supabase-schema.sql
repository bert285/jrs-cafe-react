-- ╔══════════════════════════════════════════════════════════╗
-- ║          JR's Cafe — Supabase PostgreSQL Schema          ║
-- ║  Run this in: Supabase Dashboard → SQL Editor → New Query ║
-- ╚══════════════════════════════════════════════════════════╝

-- ── Enable UUID extension ──
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ══════════════════════════════════════════════════════════
--  1. PROFILES
--     Extended user data (role + name) linked to auth.users
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'customer'
                 CHECK (role IN ('admin','staff','customer')),
  full_name    TEXT,
  email        TEXT,
  avatar_url   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ══════════════════════════════════════════════════════════
--  2. PRODUCTS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.products (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  description  TEXT,
  price        NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  category     TEXT NOT NULL DEFAULT 'Others',
  stock        INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url    TEXT,
  featured     BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- RPC to deduct stock safely
CREATE OR REPLACE FUNCTION public.deduct_stock(product_id UUID, qty INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.products
  SET stock = GREATEST(0, stock - qty), updated_at = NOW()
  WHERE id = product_id;
END;
$$;


-- ══════════════════════════════════════════════════════════
--  3. ORDERS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.orders (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number     TEXT NOT NULL UNIQUE,
  customer_name    TEXT NOT NULL,
  contact_number   TEXT NOT NULL,
  delivery_option  TEXT NOT NULL DEFAULT 'Pickup'
                     CHECK (delivery_option IN ('Pickup','Delivery')),
  payment_method   TEXT NOT NULL DEFAULT 'Cash'
                     CHECK (payment_method IN ('Cash','GCash','Maya')),
  address          TEXT,
  special_request  TEXT,
  subtotal         NUMERIC(10,2) NOT NULL DEFAULT 0,
  delivery_fee     NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount     NUMERIC(10,2) NOT NULL DEFAULT 0,
  status           TEXT NOT NULL DEFAULT 'Received'
                     CHECK (status IN ('Received','Preparing','Ready for Pickup','Delivered','Completed','Cancelled')),
  is_read          BOOLEAN DEFAULT FALSE,
  user_id          UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  4. ORDER ITEMS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.order_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id    UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name  TEXT NOT NULL,
  price         NUMERIC(10,2) NOT NULL,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  subtotal      NUMERIC(10,2) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  5. RESERVATIONS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.reservations (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_name        TEXT NOT NULL,
  contact           TEXT NOT NULL,
  email             TEXT,
  reservation_date  DATE NOT NULL,
  reservation_time  TIME NOT NULL,
  guests            INTEGER NOT NULL DEFAULT 1 CHECK (guests BETWEEN 1 AND 20),
  table_pref        TEXT DEFAULT 'Any',
  special_req       TEXT,
  status            TEXT NOT NULL DEFAULT 'Pending'
                      CHECK (status IN ('Pending','Confirmed','Cancelled','Completed')),
  is_read           BOOLEAN DEFAULT FALSE,
  user_id           UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  6. REVIEWS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_name  TEXT NOT NULL,
  comment     TEXT NOT NULL,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  status      TEXT NOT NULL DEFAULT 'Pending'
                CHECK (status IN ('Pending','Approved','Rejected')),
  is_read     BOOLEAN DEFAULT FALSE,
  user_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  7. STAFF
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.staff (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  username    TEXT UNIQUE,
  email       TEXT NOT NULL,
  contact     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  8. SALES REPORTS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.sales_reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id      UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  report_date   DATE NOT NULL,
  total_orders  INTEGER NOT NULL DEFAULT 0,
  total_sales   NUMERIC(10,2) NOT NULL DEFAULT 0,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);


-- ══════════════════════════════════════════════════════════
--  9. SETTINGS (key-value store)
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default settings
INSERT INTO public.settings (key, value)
VALUES ('cafe_open', 'true')
ON CONFLICT (key) DO NOTHING;


-- ══════════════════════════════════════════════════════════
--  INDEXES (for performance)
-- ══════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_orders_status         ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at     ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_number   ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id  ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_category     ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured     ON public.products(featured);
CREATE INDEX IF NOT EXISTS idx_reservations_date     ON public.reservations(reservation_date);
CREATE INDEX IF NOT EXISTS idx_reservations_status   ON public.reservations(status);
CREATE INDEX IF NOT EXISTS idx_reviews_status        ON public.reviews(status);


-- ══════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY (RLS) POLICIES
-- ══════════════════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings      ENABLE ROW LEVEL SECURITY;

-- Helper: check if current user is admin or staff
CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin','staff')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;


-- ── PROFILES ──
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin/staff can view all profiles"
  ON public.profiles FOR SELECT USING (public.is_admin_or_staff());

-- ── PRODUCTS (public read, admin write) ──
CREATE POLICY "Anyone can view products"
  ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin can manage products"
  ON public.products FOR ALL USING (public.is_admin());

-- ── ORDERS ──
CREATE POLICY "Anyone can create orders"
  ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can track their order by order_number"
  ON public.orders FOR SELECT USING (true);
CREATE POLICY "Admin/staff can view all orders"
  ON public.orders FOR SELECT USING (public.is_admin_or_staff());
CREATE POLICY "Admin/staff can update orders"
  ON public.orders FOR UPDATE USING (public.is_admin_or_staff());

-- ── ORDER ITEMS ──
CREATE POLICY "Anyone can create order items"
  ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view order items"
  ON public.order_items FOR SELECT USING (true);

-- ── RESERVATIONS ──
CREATE POLICY "Anyone can create reservations"
  ON public.reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin/staff can view all reservations"
  ON public.reservations FOR SELECT USING (public.is_admin_or_staff());
CREATE POLICY "Admin/staff can update reservations"
  ON public.reservations FOR UPDATE USING (public.is_admin_or_staff());
CREATE POLICY "Admin can delete reservations"
  ON public.reservations FOR DELETE USING (public.is_admin());

-- ── REVIEWS ──
CREATE POLICY "Anyone can submit reviews"
  ON public.reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view approved reviews"
  ON public.reviews FOR SELECT USING (status = 'Approved');
CREATE POLICY "Admin/staff can view all reviews"
  ON public.reviews FOR SELECT USING (public.is_admin_or_staff());
CREATE POLICY "Admin can manage reviews"
  ON public.reviews FOR ALL USING (public.is_admin());

-- ── STAFF ──
CREATE POLICY "Admin can view all staff"
  ON public.staff FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin can manage staff"
  ON public.staff FOR ALL USING (public.is_admin());
CREATE POLICY "Staff can view own record"
  ON public.staff FOR SELECT USING (auth.uid() = id);

-- ── SALES REPORTS ──
CREATE POLICY "Staff can submit their reports"
  ON public.sales_reports FOR INSERT WITH CHECK (auth.uid() = staff_id);
CREATE POLICY "Admin/staff can view all reports"
  ON public.sales_reports FOR SELECT USING (public.is_admin_or_staff());

-- ── SETTINGS ──
CREATE POLICY "Anyone can read settings"
  ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admin can update settings"
  ON public.settings FOR ALL USING (public.is_admin());


-- ══════════════════════════════════════════════════════════
--  REALTIME (enable for live order updates)
-- ══════════════════════════════════════════════════════════
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.settings;


-- ══════════════════════════════════════════════════════════
--  STORAGE BUCKET (for product images)
--  Run this separately in the Supabase Dashboard → Storage
-- ══════════════════════════════════════════════════════════
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('product-images', 'product-images', true)
-- ON CONFLICT (id) DO NOTHING;


-- ══════════════════════════════════════════════════════════
--  SEED DATA — Sample products (optional, remove if unneeded)
-- ══════════════════════════════════════════════════════════
INSERT INTO public.products (name, description, price, category, stock, featured) VALUES
  ('Café Americano',   'Classic espresso with hot water',                 85,  'Coffee',      50, true),
  ('Café Latte',       'Smooth espresso with steamed milk',               95,  'Coffee',      45, true),
  ('Cappuccino',       'Rich espresso with frothed milk foam',            95,  'Coffee',      40, false),
  ('Caramel Macchiato','Vanilla, espresso & caramel drizzle',             110, 'Coffee',      35, true),
  ('Iced Americano',   'Cold water espresso over ice',                    90,  'Iced Coffee', 50, false),
  ('Iced Latte',       'Espresso, milk & ice',                            100, 'Iced Coffee', 45, false),
  ('Iced Caramel Latte','Caramel-infused iced latte',                     115, 'Iced Coffee', 40, true),
  ('Chocolate Chip Muffin','Freshly baked with Belgian chocolate chips', 65,  'Pastry',      20, false),
  ('Butter Croissant', 'Flaky, buttery French-style croissant',           75,  'Pastry',      15, false),
  ('Club Sandwich',    'Triple-decker with chicken, egg & vegetables',   130, 'Snacks',      20, false)
ON CONFLICT DO NOTHING;
