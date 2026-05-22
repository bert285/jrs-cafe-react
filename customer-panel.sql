-- ============================================================
--  JRS CAFE — Customer Panel SQL
--  Run this in Supabase → SQL Editor → New Query
-- ============================================================

-- ── 1. Add phone column to profiles (if not already present) ──
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT;

-- ── 2. Add user_id to orders (links orders to a customer account) ──
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);

-- ── 3. Add user_id to reservations ──
ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_reservations_user_id ON public.reservations(user_id);

-- ── 4. Create notifications table ──
CREATE TABLE IF NOT EXISTS public.notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'info',   -- 'order' | 'reservation' | 'info' | 'promo'
  message     TEXT NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  reference_id UUID,                          -- optional: id of related order/reservation
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread  ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

-- ── 5. Enable Realtime for notifications ──
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;

-- ============================================================
--  RLS POLICIES
-- ============================================================

-- ── profiles: customers can read & update their own row ──
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles: owner read"   ON public.profiles;
DROP POLICY IF EXISTS "Profiles: owner update" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: admin all"    ON public.profiles;

CREATE POLICY "Profiles: owner read"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Profiles: owner update"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles: admin all"
  ON public.profiles FOR ALL
  USING (is_admin_or_staff());

-- ── orders: customers can see their own orders ──
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Orders: customer read own"  ON public.orders;
DROP POLICY IF EXISTS "Orders: customer insert"    ON public.orders;
DROP POLICY IF EXISTS "Orders: staff all"          ON public.orders;

CREATE POLICY "Orders: customer read own"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Orders: customer insert"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Orders: staff all"
  ON public.orders FOR ALL
  USING (is_admin_or_staff());

-- ── order_items: customers can read items of their own orders ──
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Order items: customer read own" ON public.order_items;
DROP POLICY IF EXISTS "Order items: staff all"         ON public.order_items;

CREATE POLICY "Order items: customer read own"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "Order items: staff all"
  ON public.order_items FOR ALL
  USING (is_admin_or_staff());

-- ── reservations: customers can see their own reservations ──
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Reservations: customer read own"   ON public.reservations;
DROP POLICY IF EXISTS "Reservations: customer insert"     ON public.reservations;
DROP POLICY IF EXISTS "Reservations: staff all"           ON public.reservations;

CREATE POLICY "Reservations: customer read own"
  ON public.reservations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Reservations: customer insert"
  ON public.reservations FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Reservations: staff all"
  ON public.reservations FOR ALL
  USING (is_admin_or_staff());

-- ── notifications: customers manage only their own ──
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Notifs: owner read"    ON public.notifications;
DROP POLICY IF EXISTS "Notifs: owner update"  ON public.notifications;
DROP POLICY IF EXISTS "Notifs: staff insert"  ON public.notifications;
DROP POLICY IF EXISTS "Notifs: staff all"     ON public.notifications;

CREATE POLICY "Notifs: owner read"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Notifs: owner update"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Notifs: staff insert"
  ON public.notifications FOR INSERT
  WITH CHECK (is_admin_or_staff());

CREATE POLICY "Notifs: staff all"
  ON public.notifications FOR ALL
  USING (is_admin_or_staff());

-- ============================================================
--  TRIGGER: auto-notify customer when order status changes
-- ============================================================

CREATE OR REPLACE FUNCTION notify_order_status_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  msg TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.user_id IS NOT NULL THEN
    msg := CASE NEW.status
      WHEN 'Received'   THEN 'We received your order! We will start preparing it shortly.'
      WHEN 'Confirmed'  THEN 'Your order has been confirmed! We are getting it ready.'
      WHEN 'Preparing'  THEN 'Great news! Your order is now being prepared.'
      WHEN 'Ready for Pickup' THEN 'Your order is ready for pickup!'
      WHEN 'Delivered'  THEN 'Your order has been delivered. Enjoy!'
      WHEN 'Cancelled'  THEN 'Your order has been cancelled. Contact us if this was a mistake.'
      ELSE 'Your order status has been updated to: ' || NEW.status
    END;

    INSERT INTO public.notifications (user_id, type, message, reference_id)
    VALUES (NEW.user_id, 'order', msg, NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_status_notify ON public.orders;
CREATE TRIGGER trg_order_status_notify
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION notify_order_status_change();

-- ============================================================
--  TRIGGER: auto-notify customer when reservation status changes
-- ============================================================

CREATE OR REPLACE FUNCTION notify_reservation_status_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  msg TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.user_id IS NOT NULL THEN
    msg := CASE NEW.status
      WHEN 'Confirmed'  THEN 'Your table reservation has been confirmed. See you soon!'
      WHEN 'Cancelled'  THEN 'Your reservation has been cancelled. Please contact us for assistance.'
      ELSE 'Your reservation status has changed to: ' || NEW.status
    END;

    INSERT INTO public.notifications (user_id, type, message, reference_id)
    VALUES (NEW.user_id, 'reservation', msg, NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reservation_status_notify ON public.reservations;
CREATE TRIGGER trg_reservation_status_notify
  AFTER UPDATE OF status ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION notify_reservation_status_change();

-- ============================================================
--  DONE ✓
--  What this script does:
--  1. Adds `phone` to profiles
--  2. Adds `user_id` to orders & reservations (links to auth.users)
--  3. Creates `notifications` table
--  4. RLS: customers see only their own data
--  5. Auto-notification triggers on order/reservation status changes
-- ============================================================
