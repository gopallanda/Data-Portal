-- ============================================================
-- MIGRATION: Flexible CSV columns (run if you already ran old setup.sql)
-- Supabase SQL Editor → New query → Paste → Run
-- ============================================================

-- 1. Add columns field to upload_history
ALTER TABLE public.upload_history
  ADD COLUMN IF NOT EXISTS columns JSONB NOT NULL DEFAULT '[]';

-- 2. Add flexible storage to uploaded_records
ALTER TABLE public.uploaded_records
  ADD COLUMN IF NOT EXISTS upload_id UUID REFERENCES public.upload_history(id) ON DELETE CASCADE;

ALTER TABLE public.uploaded_records
  ADD COLUMN IF NOT EXISTS row_data JSONB;

-- 3. Migrate old fixed-column data to JSON (if old columns exist)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'uploaded_records' AND column_name = 'title'
  ) THEN
    UPDATE public.uploaded_records
    SET row_data = jsonb_build_object(
      'title', title,
      'category', category,
      'description', description,
      'value', value::text,
      'status', status
    )
    WHERE row_data IS NULL;
  END IF;
END $$;

-- 4. Add search column for full-text search across any CSV columns
ALTER TABLE public.uploaded_records
  ADD COLUMN IF NOT EXISTS search_text TEXT
  GENERATED ALWAYS AS (row_data::text) STORED;

-- 5. Make row_data required for new rows (after migration)
UPDATE public.uploaded_records SET row_data = '{}'::jsonb WHERE row_data IS NULL;
ALTER TABLE public.uploaded_records ALTER COLUMN row_data SET DEFAULT '{}'::jsonb;
ALTER TABLE public.uploaded_records ALTER COLUMN row_data SET NOT NULL;

-- 6. Indexes
CREATE INDEX IF NOT EXISTS idx_uploaded_records_upload_id ON public.uploaded_records(upload_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_search ON public.uploaded_records(search_text);
CREATE INDEX IF NOT EXISTS idx_uploaded_records_row_data ON public.uploaded_records USING GIN (row_data);

-- 7. Set default columns for old uploads that have none
UPDATE public.upload_history
SET columns = '["title","category","description","value","status"]'::jsonb
WHERE columns = '[]'::jsonb OR columns IS NULL;

-- Done! You can now upload CSV files with any columns.
