import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

function getDeviceId(): string {
  try {
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
      deviceId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  } catch {
    return 'anon-device';
  }
}

function readLikedArticles(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('liked_articles') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLikedArticles(ids: string[]) {
  try {
    localStorage.setItem('liked_articles', JSON.stringify(ids));
  } catch {
    // abaikan bila localStorage tidak tersedia
  }
}

export function useArticleLikes(articleId: string, initialLikes: number) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sinkronkan state awal dengan localStorage (responsif tanpa menunggu jaringan).
  useEffect(() => {
    setLikes(initialLikes);
    setIsLiked(readLikedArticles().includes(articleId));
  }, [articleId, initialLikes]);

  useEffect(() => {
    let cancelled = false;
    const deviceId = getDeviceId();

    async function syncLikeStatus() {
      try {
        const data = await api.get<{ likes: number; isLiked: boolean }>(
          `/api/articles/${encodeURIComponent(articleId)}/likes?device_id=${encodeURIComponent(deviceId)}`
        );
        if (cancelled || !data) return;

        setLikes(data.likes);

        const current = readLikedArticles();
        if (data.isLiked && !current.includes(articleId)) {
          writeLikedArticles([...current, articleId]);
        } else if (!data.isLiked && current.includes(articleId)) {
          writeLikedArticles(current.filter((id) => id !== articleId));
        }
        setIsLiked(data.isLiked);
      } catch {
        // Biarkan status lokal tetap dipakai bila API tidak dapat dihubungi.
      }
    }

    syncLikeStatus();
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const toggleLike = useCallback(async () => {
    if (loading) return;
    setLoading(true);

    const deviceId = getDeviceId();
    const previousLiked = isLiked;
    const previousLikes = likes;
    const nextLiked = !previousLiked;

    // Optimistic update
    setIsLiked(nextLiked);
    setLikes(Math.max(0, previousLikes + (nextLiked ? 1 : -1)));

    const localLiked = readLikedArticles();
    if (nextLiked) {
      if (!localLiked.includes(articleId)) writeLikedArticles([...localLiked, articleId]);
    } else {
      writeLikedArticles(localLiked.filter((id) => id !== articleId));
    }

    try {
      const data = nextLiked
        ? await api.post<{ likes: number; isLiked: boolean }>(`/api/articles/${encodeURIComponent(articleId)}/likes`, {
            device_id: deviceId,
          })
        : await api.delete<{ likes: number; isLiked: boolean }>(`/api/articles/${encodeURIComponent(articleId)}/likes`, {
            device_id: deviceId,
          });

      if (data && typeof data.likes === 'number') {
        setLikes(data.likes);
        setIsLiked(!!data.isLiked);
      }
    } catch (err: any) {
      console.warn('Error toggling like:', err?.message || err);
      // Rollback bila gagal
      setIsLiked(previousLiked);
      setLikes(previousLikes);
      const current = readLikedArticles();
      if (previousLiked) {
        if (!current.includes(articleId)) writeLikedArticles([...current, articleId]);
      } else {
        writeLikedArticles(current.filter((id) => id !== articleId));
      }
    } finally {
      setLoading(false);
    }
  }, [articleId, isLiked, likes, loading]);

  return { likes, isLiked, toggleLike };
}
