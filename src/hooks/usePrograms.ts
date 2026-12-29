import { useState, useEffect } from 'react';
import { api, resolveAssetUrl } from '../lib/api';
import { ProgramDetail } from '../types';
import { CMS_DATA } from '../data/cms';

interface RawProgram {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  desc: string;
  prospects?: string[];
  skills?: string[];
  features?: string[];
  color?: string;
  light_bg?: string;
  icon_name?: string;
  img_url?: string;
  status?: 'draft' | 'published' | 'archived';
  published_at?: string;
  custom_fields?: Record<string, any> | null;
  created_at?: string;
  // Fallback bila API sudah mengirim camelCase
  lightBg?: string;
  iconName?: string;
  imgUrl?: string;
}

function mapProgram(item: RawProgram): ProgramDetail & { custom_fields?: Record<string, any> | null; created_at?: string } {
  const rawImg = item.img_url ?? item.imgUrl ?? '';
  const imgUrl = rawImg ? resolveAssetUrl(rawImg) : '';
  return {
    ...(item as any),
    id: item.id,
    name: item.name,
    slug: item.slug,
    tagline: item.tagline ?? '',
    desc: item.desc ?? '',
    prospects: Array.isArray(item.prospects) ? item.prospects : [],
    skills: Array.isArray(item.skills) ? item.skills : [],
    features: Array.isArray(item.features) ? item.features : [],
    color: item.color ?? '#0057C2',
    lightBg: item.light_bg ?? item.lightBg ?? 'bg-blue-50',
    iconName: item.icon_name ?? item.iconName ?? 'Monitor',
    imgUrl,
    status: item.status,
    published_at: item.published_at,
  };
}

export function usePrograms(options?: { status?: 'draft' | 'published' | 'archived' | 'all' }) {
  const [programs, setPrograms] = useState<ProgramDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const statusFilter = options?.status ?? 'published';

  useEffect(() => {
    let cancelled = false;

    async function fetchPrograms() {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get<RawProgram[]>(`/api/programs?status=${encodeURIComponent(statusFilter)}`);
        if (!cancelled) {
          setPrograms(Array.isArray(data) ? data.map(mapProgram) : []);
        }
      } catch (err: any) {
        console.warn('Failed to fetch programs:', err?.message || err);
        if (!cancelled) {
          setError(err?.message || 'Gagal memuat program keahlian.');
          // Fallback ke data statis agar halaman publik tetap tampil
          if (statusFilter === 'published' || statusFilter === 'all') {
            setPrograms(CMS_DATA.programs.map((p) => mapProgram(p as unknown as RawProgram)));
          } else {
            setPrograms([]);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPrograms();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  return { programs, loading, error };
}
