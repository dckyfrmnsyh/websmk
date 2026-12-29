import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface ContactContent {
  id?: string;
  title: string;
  address: string;
  phone: string;
  email: string;
  socials: { id: string; name: string; link: string }[];
}

export function useContactContent() {
  const [contact, setContact] = useState<ContactContent>(CMS_DATA.contact);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchContact() {
      setLoading(true);
      try {
        const data = await api.get<Record<string, any> | null>('/api/contact-content');
        if (data && !cancelled) {
          setContact({
            id: data.id,
            title: data.title ?? '',
            address: data.address ?? '',
            phone: data.phone ?? '',
            email: data.email ?? '',
            socials: Array.isArray(data.socials) ? data.socials : [],
          });
        }
      } catch (err: any) {
        console.warn('Failed to fetch contact content:', err?.message || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchContact();
    return () => {
      cancelled = true;
    };
  }, []);

  return { contact, loading };
}
