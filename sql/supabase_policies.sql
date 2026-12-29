-- supabase_policies.sql

-- Enable RLS on all tables
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_likes ENABLE ROW LEVEL SECURITY;

-- Public READ policies (for content tables)
CREATE POLICY "Public can read articles" ON articles FOR SELECT USING (true);
CREATE POLICY "Public can read programs" ON programs FOR SELECT USING (true);
CREATE POLICY "Public can read faqs" ON faqs FOR SELECT USING (true);
CREATE POLICY "Public can read hero_content" ON hero_content FOR SELECT USING (true);
CREATE POLICY "Public can read school_profile" ON school_profile FOR SELECT USING (true);

-- Authenticated (Admin) FULL ACCESS policies
CREATE POLICY "Admin full access articles" ON articles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access programs" ON programs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access faqs" ON faqs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access hero_content" ON hero_content FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access school_profile" ON school_profile FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access newsletter_subscribers" ON newsletter_subscribers FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- newsletter_subscribers: Public can INSERT, nobody can SELECT (except admin with service role)
CREATE POLICY "Public can subscribe to newsletter" ON newsletter_subscribers 
    FOR INSERT 
    WITH CHECK (true);

-- article_likes: Public can INSERT and SELECT
CREATE POLICY "Public can read article likes" ON article_likes 
    FOR SELECT 
    USING (true);

CREATE POLICY "Public can insert article likes" ON article_likes 
    FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Public can delete article likes" ON article_likes 
    FOR DELETE 
    USING (true);

-- spmb_content
ALTER TABLE spmb_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read spmb_content" ON spmb_content FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage spmb_content" ON spmb_content FOR ALL USING (auth.role() = 'authenticated');

-- news_content
ALTER TABLE news_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read news_content" ON news_content FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage news_content" ON news_content FOR ALL USING (auth.role() = 'authenticated');

-- contact_content
ALTER TABLE contact_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read contact_content" ON contact_content FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage contact_content" ON contact_content FOR ALL USING (auth.role() = 'authenticated');
