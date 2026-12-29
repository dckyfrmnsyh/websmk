-- SQL Migration: CMS Enhancements
-- This script configures Site Settings, Draft/Publish Workflows, and Updates RLS Policies.
-- Run this in your Supabase SQL Editor.

-- =========================================================================
-- 1. SITE SETTINGS TABLE & INITIAL SEED DATA
-- =========================================================================

CREATE TABLE IF NOT EXISTS site_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed initial configuration keys
INSERT INTO site_settings (key, value, label, description) VALUES
('spmb_open', 'true'::jsonb, 'Pendaftaran SPMB Dibuka', 'Menentukan apakah tombol pendaftaran siswa baru (SPMB) aktif di situs publik.'),
('maintenance_mode', 'false'::jsonb, 'Mode Pemeliharaan', 'Menonaktifkan akses situs publik dan menampilkan halaman pemeliharaan.'),
('theme_primary_color', '"#0057C2"'::jsonb, 'Warna Tema Utama', 'Warna aksen utama website (Hex format).'),
('hero_badge_text', '"SMK PUSAT KEUNGGULAN"'::jsonb, 'Teks Badge Hero', 'Pemberitahuan teks kecil di atas judul utama halaman beranda.')
ON CONFLICT (key) DO UPDATE SET
    label = EXCLUDED.label,
    description = EXCLUDED.description;

-- Enable Row Level Security (RLS)
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Site Settings Policies
DROP POLICY IF EXISTS "Public can read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Authenticated can manage site_settings" ON site_settings;

CREATE POLICY "Public can read site_settings" ON site_settings 
    FOR SELECT USING (true);

CREATE POLICY "Authenticated can manage site_settings" ON site_settings 
    FOR ALL USING (auth.role() = 'authenticated');

-- Trigger to auto-update updated_at on change
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_site_settings_updated_at ON site_settings;
CREATE TRIGGER update_site_settings_updated_at
    BEFORE UPDATE ON site_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();


-- =========================================================================
-- 2. DRAFT / PUBLISH WORKFLOW COLUMNS & POLICIES
-- =========================================================================

-- Create ENUM-like check constraint on text for maximum stability in migration
ALTER TABLE articles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived'));
ALTER TABLE articles ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE programs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived'));
ALTER TABLE programs ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Drop existing public read policies
DROP POLICY IF EXISTS "Public can read articles" ON articles;
DROP POLICY IF EXISTS "Public can read programs" ON programs;

-- Create dynamic status-filtering RLS policies
CREATE POLICY "Public can read articles" ON articles 
    FOR SELECT 
    USING (
        (status = 'published' AND published_at <= NOW()) 
        OR 
        (auth.role() = 'authenticated')
    );

CREATE POLICY "Public can read programs" ON programs 
    FOR SELECT 
    USING (
        (status = 'published' AND published_at <= NOW()) 
        OR 
        (auth.role() = 'authenticated')
    );
