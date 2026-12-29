import { useState, useEffect } from 'react';
import { api, resolveAssetUrl } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface HeroContent {
  badgeText: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  ctaText: string;
  secondaryCtaText: string;
  accreditationGrade: string;
  accreditationLabel: string;
  bgImageUrl: string;
  floatingBadges: { text: string; iconName: string }[];
  systemNotice: string;
}

export function useHeroContent() {
  const [hero, setHero] = useState<HeroContent>(CMS_DATA.hero as HeroContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchHero() {
      setLoading(true);
      try {
        const data = await api.get<Record<string, any> | null>('/api/hero-content');
        if (!data) {
          if (!cancelled) setHero(CMS_DATA.hero as HeroContent);
          return;
        }

        const formattedData: HeroContent = {
          badgeText: data.badge_text ?? '',
          titleLine1: data.title_line1 ?? '',
          titleLine2: data.title_line2 ?? '',
          description: data.description ?? '',
          ctaText: data.cta_text ?? '',
          secondaryCtaText: data.secondary_cta_text ?? '',
          accreditationGrade: data.accreditation_grade ?? '',
          accreditationLabel: data.accreditation_label ?? '',
          bgImageUrl: data.bg_image_url ? resolveAssetUrl(data.bg_image_url) : '',
          floatingBadges: Array.isArray(data.floating_badges) ? data.floating_badges : [],
          systemNotice: data.system_notice ?? '',
        };

        if (!cancelled) setHero(formattedData);
      } catch (err: any) {
        console.warn('Failed to fetch hero content:', err?.message || err);
        if (!cancelled) setHero(CMS_DATA.hero as HeroContent);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchHero();
    return () => {
      cancelled = true;
    };
  }, []);

  return { hero, loading, error };
}
