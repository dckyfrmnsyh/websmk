import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { PageSection } from '../types';

const STATIC_SECTIONS: PageSection[] = [
  {
    id: 's-hero',
    section_type: 'hero',
    order_index: 1,
    is_visible: true,
    config: {
      title: 'SMK Negeri 1 Tana Tidung',
      subtitle: 'Unggul, Berkarakter, Berdaya Saing Global',
      background_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070',
    },
  },
  {
    id: 's-profile',
    section_type: 'profile',
    order_index: 2,
    is_visible: true,
    config: {},
  },
  {
    id: 's-programs',
    section_type: 'programs',
    order_index: 3,
    is_visible: true,
    config: {},
  },
  {
    id: 's-spmb',
    section_type: 'spmb',
    order_index: 4,
    is_visible: true,
    config: {},
  },
  {
    id: 's-news',
    section_type: 'news',
    order_index: 5,
    is_visible: true,
    config: {},
  },
  {
    id: 's-faq',
    section_type: 'faq',
    order_index: 6,
    is_visible: true,
    config: {},
  },
];

export function usePageSections(options?: { publicOnly?: boolean }) {
  const [sections, setSections] = useState<PageSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const publicOnly = options?.publicOnly ?? true;

  const fetchSections = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await api.get<PageSection[]>(
        `/api/page-sections?publicOnly=${publicOnly ? 'true' : 'false'}`
      );

      if (Array.isArray(data) && data.length > 0) {
        setSections(data);
      } else {
        setSections(publicOnly ? STATIC_SECTIONS : STATIC_SECTIONS);
      }
    } catch (err: any) {
      console.warn('Failed to fetch page sections, falling back to static:', err?.message || err);
      setError(err?.message || 'Failed to fetch page sections');
      setSections(STATIC_SECTIONS);
    } finally {
      setLoading(false);
    }
  }, [publicOnly]);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  return { sections, loading, error, refresh: fetchSections };
}
