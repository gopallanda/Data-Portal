-- ============================================================
-- DATA PORTAL - COMPLETE SUPABASE SETUP
-- Run this ENTIRE script once in Supabase SQL Editor
-- Dashboard → SQL Editor → New query → Paste → Run
-- ============================================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 2. TABLES
-- ============================================================

-- User profiles (linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upload audit log (stores file info + column names from CSV row 1)
CREATE TABLE IF NOT EXISTS public.upload_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  total_rows INTEGER NOT NULL DEFAULT 0,
  columns JSONB NOT NULL DEFAULT '[]',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Flexible CSV/Excel rows — any columns stored as JSON
CREATE TABLE IF NOT EXISTS public.uploaded_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  upload_id UUID REFERENCES public.upload_history(id) ON DELETE CASCADE,
  row_data JSONB NOT NULL DEFAULT '{}',
  search_text TEXT GENERATED ALWAYS AS (row_data::text) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_upload_id ON public.uploaded_records(upload_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_created_at ON public.uploaded_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_search ON public.uploaded_records(search_text);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_row_data ON public.uploaded_records USING GIN (row_data);
CREATE INDEX IF NOT EXISTS idx_upload_history_uploaded_at ON public.upload_history(uploaded_at DESC);

-- ============================================================
-- 3. AUTO-CREATE PROFILE WHEN USER SIGNS UP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 4. BACKFILL PROFILES FOR EXISTING USERS
-- (Users who signed up before this schema was created)
-- ============================================================
INSERT INTO public.profiles (id, full_name, email, role)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data->>'full_name', ''),
  u.email,
  COALESCE(u.raw_user_meta_data->>'role', 'user')
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
);

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_history ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop old policies if re-running setup
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Active users can view records" ON public.uploaded_records;
DROP POLICY IF EXISTS "Admins can insert records" ON public.uploaded_records;
DROP POLICY IF EXISTS "Admins can update records" ON public.uploaded_records;
DROP POLICY IF EXISTS "Admins can delete records" ON public.uploaded_records;
DROP POLICY IF EXISTS "Admins can view upload history" ON public.upload_history;
DROP POLICY IF EXISTS "Admins can insert upload history" ON public.upload_history;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin());

-- Uploaded records: users READ, admin WRITE
CREATE POLICY "Active users can view records"
  ON public.uploaded_records FOR SELECT
  USING (public.is_active_user());

CREATE POLICY "Admins can insert records"
  ON public.uploaded_records FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update records"
  ON public.uploaded_records FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete records"
  ON public.uploaded_records FOR DELETE
  USING (public.is_admin());

-- Upload history: admin only
CREATE POLICY "Admins can view upload history"
  ON public.upload_history FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can insert upload history"
  ON public.upload_history FOR INSERT
  WITH CHECK (public.is_admin());

-- ============================================================
-- 6. SET YOUR ADMIN ACCOUNT
-- ============================================================
UPDATE public.profiles
SET role = 'admin', full_name = 'Admin'
WHERE email = 'landagopal98@gmail.com';

-- ============================================================
-- 7. VERIFY SETUP (optional - check results)
-- ============================================================
SELECT 'profiles' AS table_name, COUNT(*) AS row_count FROM public.profiles
UNION ALL
SELECT 'uploaded_records', COUNT(*) FROM public.uploaded_records
UNION ALL
SELECT 'upload_history', COUNT(*) FROM public.upload_history;
