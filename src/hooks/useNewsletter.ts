import { useState } from 'react';
import { api, getErrorMessage } from '../lib/api';

export function useNewsletter() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const subscribe = async (email: string) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await api.post('/api/newsletter', { email });
      setSuccess(true);
    } catch (err: any) {
      console.warn('Error subscribing:', err?.message || err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return { subscribe, loading, error, success };
}
