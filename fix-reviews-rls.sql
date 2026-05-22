-- ============================================================
--  FIX: Reviews RLS — Run this in Supabase SQL Editor
-- ============================================================
-- Problem: The "reviews_all" FOR ALL policy with USING (is_admin())
-- was also applying to INSERT operations, blocking customers and
-- guests from submitting reviews even though reviews_insert 
-- WITH CHECK (true) was meant to allow it.
--
-- Fix: Drop the conflicting policies and recreate them cleanly
-- so INSERT is open to everyone, and admin-only actions
-- (UPDATE/DELETE) are restricted to admins only.
-- ============================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "reviews_insert" ON public.reviews;
DROP POLICY IF EXISTS "reviews_select" ON public.reviews;
DROP POLICY IF EXISTS "reviews_all"    ON public.reviews;

-- Anyone (including guests / unauthenticated) can submit a review
CREATE POLICY "reviews_insert"
  ON public.reviews FOR INSERT
  WITH CHECK (true);

-- Customers see only Approved reviews; admin/staff see all
CREATE POLICY "reviews_select"
  ON public.reviews FOR SELECT
  USING (status = 'Approved' OR public.is_admin_or_staff());

-- Only admins can update (approve/reject) or delete reviews
CREATE POLICY "reviews_update"
  ON public.reviews FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "reviews_delete"
  ON public.reviews FOR DELETE
  USING (public.is_admin());

-- Done ✓
