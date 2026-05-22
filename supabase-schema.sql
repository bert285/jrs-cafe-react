-- ╔══════════════════════════════════════════════════════════╗
-- ║       JR's Cafe — Supabase SQL Schema (FIXED v2)         ║
-- ║  Paste this entire file into Supabase SQL Editor and Run ║
-- ╚══════════════════════════════════════════════════════════╝

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ══════════════════════════════════════════════════════════
--  1. PROFILES
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'customer'
                CHECK (role IN ('admin','staff','customer')),
  full_name   TEXT,
  email       TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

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
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  category    TEXT NOT NULL DEFAULT 'Hot Coffees',
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   TEXT,
  featured    BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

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
--  9. SETTINGS
-- ══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.settings (key, value)
VALUES ('cafe_open', 'true')
ON CONFLICT (key) DO NOTHING;

-- ══════════════════════════════════════════════════════════
--  INDEXES
-- ══════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_orders_status        ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at    ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_number  ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_category    ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured    ON public.products(featured);
CREATE INDEX IF NOT EXISTS idx_reservations_date    ON public.reservations(reservation_date);
CREATE INDEX IF NOT EXISTS idx_reservations_status  ON public.reservations(status);
CREATE INDEX IF NOT EXISTS idx_reviews_status       ON public.reviews(status);

-- ══════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
-- ══════════════════════════════════════════════════════════
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings      ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','staff'));
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$;

-- PROFILES
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin_or_staff());
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- PRODUCTS
CREATE POLICY "products_select" ON public.products FOR SELECT USING (true);
CREATE POLICY "products_all"    ON public.products FOR ALL    USING (public.is_admin());

-- ORDERS
CREATE POLICY "orders_insert" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "orders_select" ON public.orders FOR SELECT USING (true);
CREATE POLICY "orders_update" ON public.orders FOR UPDATE USING (public.is_admin_or_staff());

-- ORDER ITEMS
CREATE POLICY "order_items_insert" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "order_items_select" ON public.order_items FOR SELECT USING (true);

-- RESERVATIONS
CREATE POLICY "reservations_insert" ON public.reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "reservations_select" ON public.reservations FOR SELECT USING (public.is_admin_or_staff());
CREATE POLICY "reservations_update" ON public.reservations FOR UPDATE USING (public.is_admin_or_staff());
CREATE POLICY "reservations_delete" ON public.reservations FOR DELETE USING (public.is_admin());

-- REVIEWS
CREATE POLICY "reviews_insert" ON public.reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "reviews_select" ON public.reviews FOR SELECT USING (status = 'Approved' OR public.is_admin_or_staff());
CREATE POLICY "reviews_all"    ON public.reviews FOR ALL    USING (public.is_admin());

-- STAFF
CREATE POLICY "staff_all"    ON public.staff FOR ALL    USING (public.is_admin());
CREATE POLICY "staff_select" ON public.staff FOR SELECT USING (auth.uid() = id);

-- SALES REPORTS
CREATE POLICY "reports_insert" ON public.sales_reports FOR INSERT WITH CHECK (auth.uid() = staff_id);
CREATE POLICY "reports_select" ON public.sales_reports FOR SELECT USING (public.is_admin_or_staff());

-- SETTINGS
CREATE POLICY "settings_select" ON public.settings FOR SELECT USING (true);
CREATE POLICY "settings_all"    ON public.settings FOR ALL    USING (public.is_admin());

-- ══════════════════════════════════════════════════════════
--  REALTIME
-- ══════════════════════════════════════════════════════════
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.settings;

-- ══════════════════════════════════════════════════════════
--  SEED PRODUCTS  (24 real JR's Cafe items)
-- ══════════════════════════════════════════════════════════
INSERT INTO public.products (name, description, price, category, stock, featured, image_url) VALUES
  ('Americano',              'Classic espresso with hot water',                  85,  'Hot Coffees',       50, true,  'https://images.unsplash.com/photo-1559056199-641a0ac8b3f7?w=500&h=500&fit=crop'),
  ('Café Latte',             'Smooth espresso with steamed milk',                95,  'Hot Coffees',       45, true,  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&h=500&fit=crop'),
  ('Cappuccino',             'Rich espresso with frothed milk foam',             95,  'Hot Coffees',       40, false, 'https://images.unsplash.com/photo-1572442694455-92f0e91b12e0?w=500&h=500&fit=crop'),
  ('Espresso',               'Pure, concentrated espresso shot',                 75,  'Hot Coffees',       60, false, 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&h=500&fit=crop'),
  ('Vanilla Latte',          'Classic latte with a hint of vanilla',             100, 'Hot Coffees',       35, false, 'https://images.unsplash.com/photo-1579992357154-faf4bde95b3d?w=500&h=500&fit=crop'),
  ('Iced Coffee',            'Cold brewed coffee poured over ice',               90,  'Iced Coffees',      50, false, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500&h=500&fit=crop'),
  ('Iced Vanilla Latte',     'Vanilla-flavored iced latte with milk',            100, 'Iced Coffees',      45, true,  'https://images.unsplash.com/photo-1579192181049-ed5157637187?w=500&h=500&fit=crop'),
  ('Iced Caramel Macchiato', 'Caramel drizzle over iced espresso and milk',      115, 'Iced Coffees',      40, true,  'https://images.unsplash.com/photo-1576088160550-2173dba999ef?w=500&h=500&fit=crop'),
  ('Hazelnut Iced Coffee',   'Hazelnut-infused cold coffee over ice',            105, 'Iced Coffees',      30, false, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&h=500&fit=crop'),
  ('Cold Brew',              'Smooth, slow-steeped cold brew concentrate',       95,  'Iced Coffees',      35, false, 'https://images.unsplash.com/photo-1599639957043-966dda2b37f4?w=500&h=500&fit=crop'),
  ('Dark Mocha',             'Rich dark chocolate and espresso blend',            110, 'Specialty Coffees', 35, true,  'https://images.unsplash.com/photo-1578432556433-a231fce2f5d8?w=500&h=500&fit=crop'),
  ('Boholano Brew',          'Our signature local Bohol coffee blend',            120, 'Specialty Coffees', 25, true,  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&h=500&fit=crop'),
  ('Spanish Latte',          'Creamy condensed milk with espresso',               115, 'Specialty Coffees', 30, false, 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=500&h=500&fit=crop'),
  ('Matcha Fusion',          'Japanese matcha green tea with espresso',           125, 'Specialty Coffees', 20, false, 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500&h=500&fit=crop'),
  ('Caramel Latte',          'Velvety latte with rich caramel syrup',             110, 'Specialty Coffees', 30, false, 'https://images.unsplash.com/photo-1576088160550-2173dba999ef?w=500&h=500&fit=crop'),
  ('Blueberry Muffin',       'Freshly baked with real blueberries',               65,  'Pastries',          20, false, 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=500&h=500&fit=crop'),
  ('Choco Croissant',        'Flaky buttery croissant with chocolate filling',    75,  'Pastries',          15, false, 'https://images.unsplash.com/photo-1530519387789-4c1017266635?w=500&h=500&fit=crop'),
  ('Cinnamon Roll',          'Warm roll with cinnamon and cream cheese glaze',    80,  'Pastries',          15, false, 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=500&h=500&fit=crop'),
  ('Classic Donut',          'Glazed ring donut made fresh daily',                55,  'Pastries',          25, false, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&h=500&fit=crop'),
  ('Cheese Danish',          'Flaky pastry filled with sweet cream cheese',       70,  'Pastries',          18, false, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&h=500&fit=crop'),
  ('Mango Cheesecake',       'Creamy cheesecake with fresh mango topping',        95,  'Pastries',          12, false, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&h=500&fit=crop'),
  ('Cream Puff',             'Light choux pastry filled with whipped cream',      60,  'Pastries',          20, false, 'https://images.unsplash.com/photo-1488477181228-c2b6ab85f225?w=500&h=500&fit=crop'),
  ('Empanada',               'Crispy local pastry with savory filling',            45,  'Pastries',          30, false, 'https://images.unsplash.com/photo-1604467794349-0b74285de7e7?w=500&h=500&fit=crop'),
  ('Mocha Cookie',           'Soft baked mocha-flavored chocolate cookie',         50,  'Pastries',          30, false, 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&h=500&fit=crop')
ON CONFLICT DO NOTHING;
