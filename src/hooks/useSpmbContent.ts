import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface SpmbContent {
  id?: string;
  badgeText: string;
  title: string;
  targetYear: string;
  officialRegistrationUrl: string;
  freeRegistrationLabel: string;
  freeRegistrationValue: string;
  description: string;
  scheduleTitle: string;
  schedules: { phase: string; dateRange: string; colorClass: string }[];
  qrLabel: string;
  qrSublabel: string;
  qrValue: string;
  requirementsTitle: string;
  requirementsSubtitle: string;
  documents: string[];
  checkStatusLabel: string;
  checkStatusNotice: string;
}

export function useSpmbContent() {
  const [spmb, setSpmb] = useState<SpmbContent>(CMS_DATA.spmb);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchSpmb() {
      setLoading(true);
      try {
        const data = await api.get<Record<string, any> | null>('/api/spmb-content');
        if (data && !cancelled) {
          setSpmb({
            id: data.id,
            badgeText: data.badge_text ?? '',
            title: data.title ?? '',
            targetYear: data.target_year ?? '',
            officialRegistrationUrl: data.official_registration_url ?? '',
            freeRegistrationLabel: data.free_registration_label ?? '',
            freeRegistrationValue: data.free_registration_value ?? '',
            description: data.description ?? '',
            scheduleTitle: data.schedule_title ?? '',
            schedules: Array.isArray(data.schedules) ? data.schedules : [],
            qrLabel: data.qr_label ?? '',
            qrSublabel: data.qr_sublabel ?? '',
            qrValue: data.qr_value ?? '',
            requirementsTitle: data.requirements_title ?? '',
            requirementsSubtitle: data.requirements_subtitle ?? '',
            documents: Array.isArray(data.documents) ? data.documents : [],
            checkStatusLabel: data.check_status_label ?? '',
            checkStatusNotice: data.check_status_notice ?? '',
          });
        }
      } catch (err: any) {
        console.warn('Failed to fetch SPMB content:', err?.message || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSpmb();
    return () => {
      cancelled = true;
    };
  }, []);

  return { spmb, loading };
}
