import { useState, useEffect, useCallback } from 'react';
import { api, getErrorMessage, resolveAssetUrl } from '../lib/api';
import { MediaAsset } from '../types';

function mapAsset(item: MediaAsset): MediaAsset {
  return {
    ...item,
    public_url: item.public_url ? resolveAssetUrl(item.public_url) : item.public_url,
  };
}

export function useMediaLibrary() {
  const [mediaList, setMediaList] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<MediaAsset[]>('/api/media');
      setMediaList(Array.isArray(data) ? data.map(mapAsset) : []);
    } catch (err: any) {
      console.error('Failed to fetch media assets:', err?.message || err);
      setError(err?.message || 'Gagal memuat pustaka media');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const uploadFile = async (file: File, altText?: string): Promise<{ data: MediaAsset | null; error: any }> => {
    // Validasi di sisi klien (server juga memvalidasi)
    if (!file.type.startsWith('image/')) {
      return {
        data: null,
        error: new Error('Format file tidak didukung. Hanya file gambar (jpg, png, webp) yang diperbolehkan.'),
      };
    }
    if (file.size > 2 * 1024 * 1024) {
      return {
        data: null,
        error: new Error('Ukuran file terlalu besar. Maksimal ukuran gambar adalah 2MB.'),
      };
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (altText) formData.append('alt_text', altText);

      const created = await api.upload<MediaAsset>('/api/media', formData);
      await fetchMedia();

      return { data: created ? mapAsset(created) : null, error: null };
    } catch (err: any) {
      console.error('Failed to upload file:', err?.message || err);
      return { data: null, error: new Error(getErrorMessage(err)) };
    }
  };

  const deleteFile = async (id: string, _storagePath?: string): Promise<{ error: any }> => {
    try {
      await api.delete(`/api/media/${encodeURIComponent(id)}`);
      await fetchMedia();
      return { error: null };
    } catch (err: any) {
      console.error('Failed to delete asset:', err?.message || err);
      return { error: new Error(getErrorMessage(err)) };
    }
  };

  return {
    mediaList,
    loading,
    error,
    refresh: fetchMedia,
    uploadFile,
    deleteFile,
  };
}
