import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface FAQItem {
  q: string;
  a: string;
}

export function useFAQ() {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchFAQs() {
      setLoading(true);
      try {
        const data = await api.get<FAQItem[]>('/api/faqs');
        if (!cancelled) {
          setFaqs(Array.isArray(data) ? data.map((item) => ({ q: item.q, a: item.a })) : []);
        }
      } catch (err: any) {
        console.warn('Failed to fetch FAQs:', err?.message || err);
        if (!cancelled) {
          setError(err?.message || 'Gagal memuat FAQ.');
          setFaqs(CMS_DATA.faqs);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchFAQs();
    return () => {
      cancelled = true;
    };
  }, []);

  return { faqs, loading, error };
}
