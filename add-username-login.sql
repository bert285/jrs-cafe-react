-- ============================================================
--  Add username column to profiles (for customer login)
--  Run this in Supabase → SQL Editor
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Allow customers to set/update their own username
DROP POLICY IF EXISTS "Profiles: owner update" ON public.profiles;
CREATE POLICY "Profiles: owner update"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
