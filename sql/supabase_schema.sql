-- supabase_schema.sql

CREATE TABLE articles (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE programs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    tagline TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    prospects JSONB,
    skills JSONB,
    features JSONB,
    color TEXT,
    light_bg TEXT,
    icon_name TEXT,
    img_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    q TEXT NOT NULL,
    a TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE hero_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_text TEXT,
    title_line1 TEXT,
    title_line2 TEXT,
    description TEXT,
    cta_text TEXT,
    secondary_cta_text TEXT,
    accreditation_grade TEXT,
    accreditation_label TEXT,
    bg_image_url TEXT,
    floating_badges JSONB,
    system_notice TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE school_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_text TEXT,
    title TEXT,
    paragraphs JSONB,
    image_url TEXT,
    stats JSONB,
    benefits JSONB,
    video_profile_url TEXT,
    more_info_button_text TEXT,
    video_button_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE article_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id TEXT REFERENCES articles(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(article_id, device_id)
);

-- Indexes for performance
CREATE INDEX idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX idx_programs_slug ON programs(slug);
CREATE INDEX idx_newsletter_email ON newsletter_subscribers(email);

CREATE TABLE spmb_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_text TEXT,
    title TEXT,
    target_year TEXT,
    official_registration_url TEXT,
    free_registration_label TEXT,
    free_registration_value TEXT,
    description TEXT,
    schedule_title TEXT,
    schedules JSONB,
    qr_label TEXT,
    qr_sublabel TEXT,
    qr_value TEXT,
    requirements_title TEXT,
    requirements_subtitle TEXT,
    documents JSONB,
    check_status_label TEXT,
    check_status_notice TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE news_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_text TEXT,
    title TEXT,
    description TEXT,
    newsletter_title TEXT,
    newsletter_description TEXT,
    newsletter_placeholder TEXT,
    newsletter_cta TEXT,
    newsletter_success_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE contact_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    socials JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
