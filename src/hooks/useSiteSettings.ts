import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

export interface SiteSetting {
  id: string;
  key: string;
  value: any;
  label: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [settingsList, setSettingsList] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await api.get<SiteSetting[]>('/api/site-settings');
      if (Array.isArray(data)) {
        setSettingsList(data);
        const map: Record<string, any> = {};
        data.forEach((item) => {
          map[item.key] = item.value;
        });
        setSettings(map);
      }
    } catch (err: any) {
      console.error('Failed to fetch site settings:', err?.message || err);
      setError(err?.message || 'Gagal memuat pengaturan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSetting = useCallback(async (key: string, value: any) => {
    try {
      const updated = await api.put<SiteSetting>(`/api/site-settings/${encodeURIComponent(key)}`, { value });

      // Optimistically update the state
      setSettings((prev) => ({ ...prev, [key]: value }));
      setSettingsList((prevList) =>
        prevList.map((item) =>
          item.key === key ? { ...item, value: updated?.value ?? value, updated_at: updated?.updated_at } : item
        )
      );

      return { error: null };
    } catch (err: any) {
      console.error(`Failed to update setting for key ${key}:`, err?.message || err);
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  }, []);

  return {
    settings,
    settingsList,
    loading,
    error,
    refresh: fetchSettings,
    updateSetting,
  };
}
