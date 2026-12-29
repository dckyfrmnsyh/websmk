import { useState, useEffect } from 'react';
import { api, resolveAssetUrl } from '../lib/api';
import { CMS_DATA } from '../data/cms';

export interface SchoolProfile {
  badgeText: string;
  title: string;
  paragraphs: string[];
  imageUrl: string;
  stats: { number: string; label: string; iconName: string }[];
  benefits: { title: string; desc: string }[];
  videoProfileUrl: string;
  moreInfoButtonText: string;
  videoButtonText: string;
}

export function useSchoolProfile() {
  const [profile, setProfile] = useState<SchoolProfile>(CMS_DATA.profile as SchoolProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      setLoading(true);
      try {
        const data = await api.get<Record<string, any> | null>('/api/school-profile');
        if (!data) {
          if (!cancelled) setProfile(CMS_DATA.profile as SchoolProfile);
          return;
        }

        const formattedData: SchoolProfile = {
          badgeText: data.badge_text ?? '',
          title: data.title ?? '',
          paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
          imageUrl: data.image_url ? resolveAssetUrl(data.image_url) : '',
          stats: Array.isArray(data.stats) ? data.stats : [],
          benefits: Array.isArray(data.benefits) ? data.benefits : [],
          videoProfileUrl: data.video_profile_url ?? '',
          moreInfoButtonText: data.more_info_button_text ?? '',
          videoButtonText: data.video_button_text ?? '',
        };

        if (!cancelled) setProfile(formattedData);
      } catch (err: any) {
        console.warn('Failed to fetch school profile:', err?.message || err);
        if (!cancelled) setProfile(CMS_DATA.profile as SchoolProfile);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  return { profile, loading, error };
}
