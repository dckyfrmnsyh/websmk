import { useState, useEffect } from 'react';
import { api, resolveAssetUrl } from '../lib/api';

export interface Article {
  id: string;
  category: string;
  date: string;
  title: string;
  summary: string;
  content: string;
  image_url: string;
  imageUrl?: string;
  views: number;
  likes: number;
  status: 'draft' | 'published' | 'archived';
  published_at: string;
  created_at: string;
  custom_fields?: Record<string, any> | null;
}

export function useArticles(options?: { status?: 'draft' | 'published' | 'archived' | 'all' }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const statusFilter = options?.status ?? 'published';

  useEffect(() => {
    let cancelled = false;

    async function fetchArticles() {
      setLoading(true);
      try {
        const data = await api.get<Article[]>(`/api/articles?status=${encodeURIComponent(statusFilter)}`);
        if (!cancelled && Array.isArray(data)) {
          setArticles(
            data.map((item) => {
              const resolved = item.image_url ? resolveAssetUrl(item.image_url) : item.image_url;
              return { ...item, image_url: resolved ?? '', imageUrl: resolved ?? item.imageUrl };
            })
          );
        }
      } catch (err: any) {
        console.warn('Failed to fetch articles:', err?.message || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchArticles();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  return { articles, loading };
}
