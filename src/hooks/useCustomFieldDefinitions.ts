import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { CustomFieldDefinition } from '../types';

export function useCustomFieldDefinitions(tableName: 'programs' | 'articles') {
  const [definitions, setDefinitions] = useState<CustomFieldDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDefinitions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await api.get<CustomFieldDefinition[]>(
        `/api/custom-fields?table_name=${encodeURIComponent(tableName)}`
      );
      setDefinitions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.warn(`Failed to fetch field definitions for ${tableName}:`, err?.message || err);
      setError(err?.message || 'Failed to load custom fields');
    } finally {
      setLoading(false);
    }
  }, [tableName]);

  useEffect(() => {
    fetchDefinitions();
  }, [fetchDefinitions]);

  return { definitions, loading, error, refresh: fetchDefinitions };
}
export default useCustomFieldDefinitions;
