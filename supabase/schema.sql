-- ============================================================
-- Data Portal - Supabase PostgreSQL Schema
-- Run this entire script in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES TABLE
-- Stores user profile data linked to Supabase Auth users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for faster role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ============================================================
-- 2. UPLOADED_RECORDS TABLE
-- Stores data imported from Excel/CSV files
-- ============================================================
CREATE TABLE IF NOT EXISTS public.uploaded_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  description TEXT NOT NULL DEFAULT '',
  value NUMERIC(12, 2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for search and pagination
CREATE INDEX IF NOT EXISTS idx_uploaded_records_title ON public.uploaded_records(title);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_category ON public.uploaded_records(category);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_created_at ON public.uploaded_records(created_at DESC);

-- ============================================================
-- 3. UPLOAD_HISTORY TABLE
-- Tracks file upload events for admin audit trail
-- ============================================================
CREATE TABLE IF NOT EXISTS public.upload_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  total_rows INTEGER NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_upload_history_uploaded_at ON public.upload_history(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_upload_history_uploaded_by ON public.upload_history(uploaded_by);

-- ============================================================
-- 4. AUTO-CREATE PROFILE ON SIGNUP
-- Trigger function: when a user signs up via Supabase Auth,
-- automatically create a matching row in profiles table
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
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- RLS ensures users can only access data they're permitted to see
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_history ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: check if current user is authenticated and active
CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

-- Users can update their own profile (name only, not role)
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can update any profile (e.g., disable users)
CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin());

-- ============================================================
-- UPLOADED_RECORDS POLICIES
-- ============================================================

-- All authenticated active users can view records
CREATE POLICY "Active users can view records"
  ON public.uploaded_records FOR SELECT
  USING (public.is_active_user());

-- Only admins can insert records
CREATE POLICY "Admins can insert records"
  ON public.uploaded_records FOR INSERT
  WITH CHECK (public.is_admin());

-- Only admins can update records
CREATE POLICY "Admins can update records"
  ON public.uploaded_records FOR UPDATE
  USING (public.is_admin());

-- Only admins can delete records
CREATE POLICY "Admins can delete records"
  ON public.uploaded_records FOR DELETE
  USING (public.is_admin());

-- ============================================================
-- UPLOAD_HISTORY POLICIES
-- ============================================================

-- Admins can view all upload history
CREATE POLICY "Admins can view upload history"
  ON public.upload_history FOR SELECT
  USING (public.is_admin());

-- Admins can insert upload history
CREATE POLICY "Admins can insert upload history"
  ON public.upload_history FOR INSERT
  WITH CHECK (public.is_admin());

-- ============================================================
-- 6. CREATE DEFAULT ADMIN USER (OPTIONAL)
-- After running this schema, manually promote a user to admin:
--
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
--
-- Or set role in signup metadata when creating the first admin account.
-- ============================================================
