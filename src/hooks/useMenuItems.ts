import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { MenuItem } from '../types';
import { CMS_DATA } from '../data/cms';

export function buildMenuTree(items: MenuItem[]): MenuItem[] {
  const itemMap: Record<string, MenuItem> = {};

  // Clone to avoid mutation and initialize children array
  items.forEach((item) => {
    itemMap[item.id] = { ...item, children: [] };
  });

  const roots: MenuItem[] = [];

  items.forEach((item) => {
    const mappedItem = itemMap[item.id];
    if (item.parent_id && itemMap[item.parent_id]) {
      itemMap[item.parent_id].children?.push(mappedItem);
    } else {
      roots.push(mappedItem);
    }
  });

  const sortItems = (arr: MenuItem[]) => {
    arr.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    arr.forEach((i) => {
      if (i.children && i.children.length > 0) {
        sortItems(i.children);
      }
    });
  };

  sortItems(roots);
  return roots;
}

const FALLBACK_ITEMS: MenuItem[] = CMS_DATA.navigation.map((nav, index) => ({
  id: nav.id,
  label: nav.label,
  url: nav.id, // e.g. "beranda", "profil"
  order_index: index,
  is_visible: true,
  open_in_new_tab: false,
  parent_id: null,
  children: [],
}));

export function useMenuItems() {
  const [allItems, setAllItems] = useState<MenuItem[]>([]);
  const [menuTree, setMenuTree] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenuItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await api.get<MenuItem[]>('/api/menu-items');

      if (Array.isArray(data) && data.length > 0) {
        setAllItems(data);
        setMenuTree(buildMenuTree(data));
      } else {
        setAllItems(FALLBACK_ITEMS);
        setMenuTree(FALLBACK_ITEMS);
      }
    } catch (err: any) {
      console.warn('Error fetching menu items:', err?.message || err);
      setError(err?.message || 'Gagal memuat menu navigasi');
      setAllItems(FALLBACK_ITEMS);
      setMenuTree(FALLBACK_ITEMS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenuItems();
  }, [fetchMenuItems]);

  return {
    allItems,
    menuTree,
    loading,
    error,
    refresh: fetchMenuItems,
  };
}
