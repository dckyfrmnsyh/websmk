-- ==========================================
-- SQL MIGRATION FOR SMK NEGERI 1 TANA TIDUNG
-- FEATURES: PAGE BUILDER, ROLE-BASED PERMISSIONS, & DYNAMIC CUSTOM FIELDS
-- ==========================================

-- --------------------------------------------------
-- 1. PAGE BUILDER / DYNAMIC SECTION ORDERING (page_sections)
-- --------------------------------------------------

CREATE TABLE IF NOT EXISTS public.page_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_type TEXT NOT NULL, -- 'hero' | 'profile' | 'programs' | 'spmb' | 'news' | 'faq' | 'newsletter' | 'custom_html'
    order_index INT NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;


-- --------------------------------------------------
-- 2. ROLE-BASED DYNAMIC PERMISSIONS
-- --------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name TEXT UNIQUE NOT NULL, -- 'super_admin' | 'content_editor'
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID REFERENCES public.admin_roles(id) ON DELETE CASCADE NOT NULL,
    resource TEXT NOT NULL, -- 'articles' | 'programs' | 'menu_items' | 'site_settings' | 'page_sections' | 'custom_fields'
    action TEXT NOT NULL, -- 'create' | 'read' | 'update' | 'delete'
    allowed BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_role_resource_action UNIQUE (role_id, resource, action)
);

CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES public.admin_roles(id) ON DELETE RESTRICT NOT NULL,
    full_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;


-- --------------------------------------------------
-- 3. DYNAMIC PERMISSION CHECKING FUNCTION (has_permission)
-- --------------------------------------------------

CREATE OR REPLACE FUNCTION public.has_permission(req_resource TEXT, req_action TEXT)
RETURNS BOOLEAN SECURITY DEFINER AS $$
DECLARE
    user_role_name TEXT;
    is_allowed BOOLEAN;
BEGIN
    -- If user is not authenticated, return false
    IF auth.role() <> 'authenticated' THEN
        RETURN FALSE;
    END IF;

    -- Get user role name
    SELECT r.role_name INTO user_role_name
    FROM public.admin_users u
    JOIN public.admin_roles r ON u.role_id = r.id
    WHERE u.user_id = auth.uid();

    -- If no role mapping, return false
    IF user_role_name IS NULL THEN
        RETURN FALSE;
    END IF;

    -- super_admin bypasses all checks and has full access
    IF user_role_name = 'super_admin' THEN
        RETURN TRUE;
    END IF;

    -- Check explicit permission
    SELECT allowed INTO is_allowed
    FROM public.admin_permissions p
    JOIN public.admin_roles r ON p.role_id = r.id
    WHERE r.role_name = user_role_name
      AND p.resource = req_resource
      AND p.action = req_action;

    RETURN COALESCE(is_allowed, FALSE);
END;
$$ LANGUAGE plpgsql;


-- --------------------------------------------------
-- 4. DYNAMIC CUSTOM FIELDS (custom_fields & Definitions)
-- --------------------------------------------------

-- Add JSONB columns for dynamic metadata fields to content tables
ALTER TABLE public.programs ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.custom_field_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL, -- 'programs' | 'articles'
    field_key TEXT NOT NULL,
    label TEXT NOT NULL,
    field_type TEXT NOT NULL, -- 'text' | 'textarea' | 'number' | 'boolean' | 'select'
    options JSONB DEFAULT NULL, -- options list (string array) for select types
    order_index INT NOT NULL DEFAULT 0,
    is_required BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_table_field_key UNIQUE (table_name, field_key)
);

-- Enable RLS
ALTER TABLE public.custom_field_definitions ENABLE ROW LEVEL SECURITY;


-- --------------------------------------------------
-- 5. POLICIES SETUP (Using has_permission for dynamic access control)
-- --------------------------------------------------

-- --- page_sections Policies ---
DROP POLICY IF EXISTS "Allow public SELECT visible sections" ON public.page_sections;
CREATE POLICY "Allow public SELECT visible sections" 
    ON public.page_sections FOR SELECT 
    USING (is_visible = true OR (auth.role() = 'authenticated' AND public.has_permission('page_sections', 'read')));

DROP POLICY IF EXISTS "Allow admin INSERT sections" ON public.page_sections;
CREATE POLICY "Allow admin INSERT sections" 
    ON public.page_sections FOR INSERT 
    TO authenticated 
    WITH CHECK (public.has_permission('page_sections', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE sections" ON public.page_sections;
CREATE POLICY "Allow admin UPDATE sections" 
    ON public.page_sections FOR UPDATE 
    TO authenticated 
    USING (public.has_permission('page_sections', 'update'))
    WITH CHECK (public.has_permission('page_sections', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE sections" ON public.page_sections;
CREATE POLICY "Allow admin DELETE sections" 
    ON public.page_sections FOR DELETE 
    TO authenticated 
    USING (public.has_permission('page_sections', 'delete'));


-- --- custom_field_definitions Policies ---
DROP POLICY IF EXISTS "Allow public SELECT field definitions" ON public.custom_field_definitions;
CREATE POLICY "Allow public SELECT field definitions" 
    ON public.custom_field_definitions FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Allow admin INSERT field definitions" ON public.custom_field_definitions;
CREATE POLICY "Allow admin INSERT field definitions" 
    ON public.custom_field_definitions FOR INSERT 
    TO authenticated 
    WITH CHECK (public.has_permission('custom_fields', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE field definitions" ON public.custom_field_definitions;
CREATE POLICY "Allow admin UPDATE field definitions" 
    ON public.custom_field_definitions FOR UPDATE 
    TO authenticated 
    USING (public.has_permission('custom_fields', 'update'))
    WITH CHECK (public.has_permission('custom_fields', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE field definitions" ON public.custom_field_definitions;
CREATE POLICY "Allow admin DELETE field definitions" 
    ON public.custom_field_definitions FOR DELETE 
    TO authenticated 
    USING (public.has_permission('custom_fields', 'delete'));


-- --- admin_roles and admin_permissions Policies ---
DROP POLICY IF EXISTS "Allow authenticated select roles" ON public.admin_roles;
CREATE POLICY "Allow authenticated select roles" ON public.admin_roles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated select permissions" ON public.admin_permissions;
CREATE POLICY "Allow authenticated select permissions" ON public.admin_permissions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow admin manage roles" ON public.admin_roles;
CREATE POLICY "Allow admin manage roles" ON public.admin_roles FOR ALL TO authenticated USING (public.has_permission('roles', 'update')) WITH CHECK (public.has_permission('roles', 'update'));

DROP POLICY IF EXISTS "Allow admin manage permissions" ON public.admin_permissions;
CREATE POLICY "Allow admin manage permissions" ON public.admin_permissions FOR ALL TO authenticated USING (public.has_permission('roles', 'update')) WITH CHECK (public.has_permission('roles', 'update'));


-- --- admin_users Policies ---
DROP POLICY IF EXISTS "Allow authenticated select admin users" ON public.admin_users;
CREATE POLICY "Allow authenticated select admin users" ON public.admin_users FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow super_admin manage admin users" ON public.admin_users;
CREATE POLICY "Allow super_admin manage admin users" ON public.admin_users FOR ALL TO authenticated USING (public.has_permission('admin_users', 'update')) WITH CHECK (public.has_permission('admin_users', 'update'));


-- --- ARTICLES RLS UPDATES (Dynamic checking) ---
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read published articles" ON public.articles;
DROP POLICY IF EXISTS "Allow public SELECT published articles" ON public.articles;
CREATE POLICY "Allow public SELECT published articles" 
    ON public.articles FOR SELECT 
    USING (status = 'published' OR (auth.role() = 'authenticated' AND public.has_permission('articles', 'read')));

DROP POLICY IF EXISTS "Allow authenticated full access to articles" ON public.articles;
DROP POLICY IF EXISTS "Allow admin INSERT articles" ON public.articles;
CREATE POLICY "Allow admin INSERT articles" 
    ON public.articles FOR INSERT TO authenticated 
    WITH CHECK (public.has_permission('articles', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE articles" ON public.articles;
CREATE POLICY "Allow admin UPDATE articles" 
    ON public.articles FOR UPDATE TO authenticated 
    USING (public.has_permission('articles', 'update'))
    WITH CHECK (public.has_permission('articles', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE articles" ON public.articles;
CREATE POLICY "Allow admin DELETE articles" 
    ON public.articles FOR DELETE TO authenticated 
    USING (public.has_permission('articles', 'delete'));


-- --- PROGRAMS RLS UPDATES (Dynamic checking) ---
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read published programs" ON public.programs;
DROP POLICY IF EXISTS "Allow public SELECT published programs" ON public.programs;
CREATE POLICY "Allow public SELECT published programs" 
    ON public.programs FOR SELECT 
    USING (status = 'published' OR (auth.role() = 'authenticated' AND public.has_permission('programs', 'read')));

DROP POLICY IF EXISTS "Allow authenticated full access to programs" ON public.programs;
DROP POLICY IF EXISTS "Allow admin INSERT programs" ON public.programs;
CREATE POLICY "Allow admin INSERT programs" 
    ON public.programs FOR INSERT TO authenticated 
    WITH CHECK (public.has_permission('programs', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE programs" ON public.programs;
CREATE POLICY "Allow admin UPDATE programs" 
    ON public.programs FOR UPDATE TO authenticated 
    USING (public.has_permission('programs', 'update'))
    WITH CHECK (public.has_permission('programs', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE programs" ON public.programs;
CREATE POLICY "Allow admin DELETE programs" 
    ON public.programs FOR DELETE TO authenticated 
    USING (public.has_permission('programs', 'delete'));


-- --- SITE SETTINGS RLS UPDATES ---
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read on site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow public SELECT site_settings" ON public.site_settings;
CREATE POLICY "Allow public SELECT site_settings" ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated write on site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow admin INSERT site_settings" ON public.site_settings;
CREATE POLICY "Allow admin INSERT site_settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_permission('site_settings', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE site_settings" ON public.site_settings;
CREATE POLICY "Allow admin UPDATE site_settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_permission('site_settings', 'update')) WITH CHECK (public.has_permission('site_settings', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE site_settings" ON public.site_settings;
CREATE POLICY "Allow admin DELETE site_settings" ON public.site_settings FOR DELETE TO authenticated USING (public.has_permission('site_settings', 'delete'));


-- --- MENU ITEMS RLS UPDATES ---
DROP POLICY IF EXISTS "Allow public select visible menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Allow public SELECT visible menu items" ON public.menu_items;
CREATE POLICY "Allow public SELECT visible menu items" 
    ON public.menu_items FOR SELECT 
    USING (is_visible = true OR (auth.role() = 'authenticated' AND public.has_permission('menu_items', 'read')));

DROP POLICY IF EXISTS "Allow authenticated users full access to menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Allow admin INSERT menu_items" ON public.menu_items;
CREATE POLICY "Allow admin INSERT menu_items" ON public.menu_items FOR INSERT TO authenticated WITH CHECK (public.has_permission('menu_items', 'create'));

DROP POLICY IF EXISTS "Allow admin UPDATE menu_items" ON public.menu_items;
CREATE POLICY "Allow admin UPDATE menu_items" ON public.menu_items FOR UPDATE TO authenticated USING (public.has_permission('menu_items', 'update')) WITH CHECK (public.has_permission('menu_items', 'update'));

DROP POLICY IF EXISTS "Allow admin DELETE menu_items" ON public.menu_items;
CREATE POLICY "Allow admin DELETE menu_items" ON public.menu_items FOR DELETE TO authenticated USING (public.has_permission('menu_items', 'delete'));


-- --------------------------------------------------
-- 6. SEED INITIAL DATA FOR ROLES & PERMISSIONS
-- --------------------------------------------------

INSERT INTO public.admin_roles (id, role_name, description) VALUES
  ('11111111-1111-1111-1111-111111111111', 'super_admin', 'Role dengan akses penuh ke semua modul sistem'),
  ('22222222-2222-2222-2222-222222222222', 'content_editor', 'Role untuk memelihara konten artikel dan program keahlian')
ON CONFLICT (role_name) DO UPDATE SET description = EXCLUDED.description;

-- Seed Content Editor permissions (Only articles & programs; no deletes, no roles/menu/site_settings)
INSERT INTO public.admin_permissions (role_id, resource, action, allowed) VALUES
  ('22222222-2222-2222-2222-222222222222', 'articles', 'create', true),
  ('22222222-2222-2222-2222-222222222222', 'articles', 'read', true),
  ('22222222-2222-2222-2222-222222222222', 'articles', 'update', true),
  ('22222222-2222-2222-2222-222222222222', 'articles', 'delete', false),
  ('22222222-2222-2222-2222-222222222222', 'programs', 'create', true),
  ('22222222-2222-2222-2222-222222222222', 'programs', 'read', true),
  ('22222222-2222-2222-2222-222222222222', 'programs', 'update', true),
  ('22222222-2222-2222-2222-222222222222', 'programs', 'delete', false),
  ('22222222-2222-2222-2222-222222222222', 'menu_items', 'read', true)
ON CONFLICT ON CONSTRAINT unique_role_resource_action DO UPDATE SET allowed = EXCLUDED.allowed;


-- --------------------------------------------------
-- 7. SEED INITIAL PAGE SECTIONS
-- --------------------------------------------------

INSERT INTO public.page_sections (id, section_type, order_index, is_visible, config) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'hero', 1, true, '{"title": "SMK Negeri 1 Tana Tidung", "subtitle": "Unggul, Berkarakter, Berdaya Saing Global", "background_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070"}'),
  ('a0000000-0000-0000-0000-000000000002', 'profile', 2, true, '{"title": "Membangun Masa Depan Gemilang", "badge_text": "Sambutan Kepala Sekolah"}'),
  ('a0000000-0000-0000-0000-000000000003', 'programs', 3, true, '{}'),
  ('a0000000-0000-0000-0000-000000000004', 'spmb', 4, true, '{"year": "2026", "badge_text": "PPDB 2026 Telah Dibuka!"}'),
  ('a0000000-0000-0000-0000-000000000005', 'news', 5, true, '{}'),
  ('a0000000-0000-0000-0000-000000000006', 'faq', 6, true, '{}')
ON CONFLICT (id) DO NOTHING;


-- --------------------------------------------------
-- 8. AUTOPLAY / PREVIEW ONBOARDING FUNCTION
-- --------------------------------------------------

CREATE OR REPLACE FUNCTION public.ensure_admin_user()
RETURNS VOID SECURITY DEFINER AS $$
DECLARE
    role_super_admin_id UUID;
    user_exists BOOLEAN;
BEGIN
    IF auth.role() <> 'authenticated' THEN
        RETURN;
    END IF;

    -- Check if user already exists in admin_users
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
    ) INTO user_exists;

    IF NOT user_exists THEN
        -- Get super_admin role ID
        SELECT id INTO role_super_admin_id FROM public.admin_roles WHERE role_name = 'super_admin';
        
        -- Default to super_admin for convenient development in preview
        INSERT INTO public.admin_users (user_id, role_id, full_name)
        VALUES (auth.uid(), role_super_admin_id, COALESCE(auth.jwt() ->> 'email', 'Admin User'));
    END IF;
END;
$$ LANGUAGE plpgsql;
