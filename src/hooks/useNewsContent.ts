import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface NewsContent {
  id?: string;
  badgeText: string;
  title: string;
  description: string;
  newsletterTitle: string;
  newsletterDescription: string;
  newsletterPlaceholder: string;
  newsletterCta: string;
  newsletterSuccessMessage: string;
}

export function useNewsContent() {
  const [news, setNews] = useState<NewsContent>(CMS_DATA.news);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchNews() {
      setLoading(true);
      try {
        const data = await api.get<Record<string, any> | null>('/api/news-content');
        if (data && !cancelled) {
          setNews({
            id: data.id,
            badgeText: data.badge_text ?? '',
            title: data.title ?? '',
            description: data.description ?? '',
            newsletterTitle: data.newsletter_title ?? '',
            newsletterDescription: data.newsletter_description ?? '',
            newsletterPlaceholder: data.newsletter_placeholder ?? '',
            newsletterCta: data.newsletter_cta ?? '',
            newsletterSuccessMessage: data.newsletter_success_message ?? '',
          });
        }
      } catch (err: any) {
        console.warn('Failed to fetch news content:', err?.message || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchNews();
    return () => {
      cancelled = true;
    };
  }, []);

  return { news, loading };
}
