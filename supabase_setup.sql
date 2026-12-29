-- ==========================================
-- SQL MIGRATION FOR SMK NEGERI 1 TANA TIDUNG
-- FEATURES: DYNAMIC NAVIGATION MENU & MEDIA LIBRARY
-- ==========================================

-- --------------------------------------------------
-- 1. DYNAMIC NAVIGATION MENU (menu_items)
-- --------------------------------------------------

CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    label TEXT NOT NULL,
    url TEXT NOT NULL,
    icon TEXT,
    parent_id UUID REFERENCES public.menu_items(id) ON DELETE SET NULL,
    order_index INT NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    open_in_new_tab BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public select visible menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Allow authenticated users full access to menu items" ON public.menu_items;

-- Policies
CREATE POLICY "Allow public select visible menu items" 
    ON public.menu_items
    FOR SELECT 
    USING (is_visible = true);

CREATE POLICY "Allow authenticated users full access to menu items" 
    ON public.menu_items
    FOR ALL 
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- --------------------------------------------------
-- SEED INITIAL DATA FOR MENU ITEMS (Sesuai Struktur Halaman)
-- --------------------------------------------------

-- First, let's insert the main parent items
INSERT INTO public.menu_items (id, label, url, icon, parent_id, order_index, is_visible, open_in_new_tab)
VALUES 
  ('a1111111-1111-1111-1111-111111111111', 'Beranda', 'beranda', 'Home', null, 1, true, false),
  ('b2222222-2222-2222-2222-222222222222', 'Profil Sekolah', 'profil', 'School', null, 2, true, false),
  ('c3333333-3333-3333-3333-333333333333', 'Program Keahlian', 'program', 'BookOpen', null, 3, true, false),
  ('d4444444-4444-4444-4444-444444444444', 'SPMB 2026', 'spmb', 'ClipboardList', null, 4, true, false),
  ('e5555555-5555-5555-5555-555555555555', 'Berita & Artikel', 'berita', 'FileText', null, 5, true, false)
ON CONFLICT (id) DO NOTHING;

-- Second, let's insert submenu items for 'Profil Sekolah' parent
INSERT INTO public.menu_items (id, label, url, icon, parent_id, order_index, is_visible, open_in_new_tab)
VALUES
  ('b2222222-2222-2222-2222-222222222223', 'Profil Umum', '#profil', 'Info', 'b2222222-2222-2222-2222-222222222222', 1, true, false),
  ('b2222222-2222-2222-2222-222222222224', 'Visi & Misi', 'visimisi', 'Award', 'b2222222-2222-2222-2222-222222222222', 2, true, false)
ON CONFLICT (id) DO NOTHING;


-- --------------------------------------------------
-- 2. DYNAMIC MEDIA ASSETS LIBRARY (media_assets)
-- --------------------------------------------------

CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    public_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size_kb INT NOT NULL,
    alt_text TEXT,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public select media assets" ON public.media_assets;
DROP POLICY IF EXISTS "Allow authenticated users full access to media assets" ON public.media_assets;

-- Policies
CREATE POLICY "Allow public select media assets" 
    ON public.media_assets
    FOR SELECT 
    USING (true);

CREATE POLICY "Allow authenticated users full access to media assets" 
    ON public.media_assets
    FOR ALL 
    TO authenticated
    USING (true)
    WITH CHECK (true);


-- --------------------------------------------------
-- 3. SUPABASE STORAGE BUCKET CONFIGURATION & POLICIES
-- --------------------------------------------------

-- Note: Ensure you run this script in the Supabase SQL Editor.
-- It will register 'media' bucket and enable security permissions.

INSERT INTO storage.buckets (id, name, public) 
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies on 'media' if any
DROP POLICY IF EXISTS "Allow public select on media bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated insert on media bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete on media bucket" ON storage.objects;

-- Storage Policies
CREATE POLICY "Allow public select on media bucket" 
    ON storage.objects
    FOR SELECT 
    TO public 
    USING (bucket_id = 'media');

CREATE POLICY "Allow authenticated insert on media bucket" 
    ON storage.objects
    FOR INSERT 
    TO authenticated 
    WITH CHECK (bucket_id = 'media');

CREATE POLICY "Allow authenticated delete on media bucket" 
    ON storage.objects
    FOR DELETE 
    TO authenticated 
    USING (bucket_id = 'media');
