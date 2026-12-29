import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { MenuItem } from '../../types';
import { useMenuItems } from '../../hooks/useMenuItems';
import { 
  Plus, Edit2, Trash2, GripVertical, Check, AlertCircle, Loader2, 
  HelpCircle, ExternalLink, Eye, EyeOff, Save, ArrowLeft, RefreshCw 
} from 'lucide-react';
import { motion } from 'motion/react';
import { IconMap } from '../../components/CmsIcon';
import { ConfirmModal } from '../../components/admin/AdminFeedback';

export function ManageMenuPage() {
  const { allItems, menuTree, loading, error, refresh } = useMenuItems();
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<MenuItem>>({});
  const [saving, setSaving] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [localToasts, setLocalToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' }>>([]);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setLocalToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setLocalToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // Only menu items that do not have a parent can be parents (avoid deep nested recursive structures)
  const availableParents = allItems.filter(item => !item.parent_id);

  // Common Lucide icons available in CMS_DATA
  const availableIcons = Object.keys(IconMap);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    setSaving(true);
    const isNew = !currentItem.id;

    const payload = {
      label: currentItem.label,
      url: currentItem.url,
      icon: currentItem.icon || null,
      parent_id: currentItem.parent_id || null,
      order_index: currentItem.order_index ?? allItems.length,
      is_visible: currentItem.is_visible ?? true,
      open_in_new_tab: currentItem.open_in_new_tab ?? false,
    };

    try {
      if (isNew) {
        await api.post('/api/menu-items', payload);
      } else {
        await api.put(`/api/menu-items/${encodeURIComponent(currentItem.id!)}`, payload);
      }

      triggerToast(
        isNew
          ? `Menu "${payload.label}" berhasil ditambahkan!`
          : `Menu "${payload.label}" berhasil diperbarui!`,
        'success'
      );
      setIsEditing(false);
      setCurrentItem({});
      refresh();
    } catch (err: any) {
      console.error('Error saving menu item:', err);
      triggerToast(`Gagal menyimpan menu: ${getErrorMessage(err)}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: MenuItem) => {
    setItemToDelete(item);
  };

  const confirmDeleteMenu = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/api/menu-items/${encodeURIComponent(itemToDelete.id)}`);
      triggerToast(`Menu "${itemToDelete.label}" berhasil dihapus.`, 'success');
      setItemToDelete(null);
      refresh();
    } catch (err: any) {
      console.error('Error deleting menu item:', err);
      triggerToast(`Gagal menghapus menu: ${getErrorMessage(err)}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  // --- Native HTML5 Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedItemId(id);
    e.dataTransfer.effectAllowed = 'move';
    // Transparent drag preview styling can be added if needed
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetId: string, parentId: string | null) => {
    e.preventDefault();
    if (!draggedItemId || draggedItemId === targetId) return;

    // Get sibling list (items with same parent)
    const siblings = allItems
      .filter(item => item.parent_id === parentId)
      .sort((a, b) => a.order_index - b.order_index);

    const draggedIndex = siblings.findIndex(item => item.id === draggedItemId);
    const targetIndex = siblings.findIndex(item => item.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const updatedSiblings = [...siblings];
    const [draggedItem] = updatedSiblings.splice(draggedIndex, 1);
    updatedSiblings.splice(targetIndex, 0, draggedItem);

    // Update order_index locally first for smooth animations
    const updatedWithIndex = updatedSiblings.map((item, index) => ({
      ...item,
      order_index: index
    }));

    // Simpan urutan baru ke API
    try {
      await api.put('/api/menu-items/reorder', {
        items: updatedWithIndex.map((item) => ({ id: item.id, order_index: item.order_index })),
      });
      triggerToast('Urutan navigasi berhasil diperbarui!', 'success');
      refresh();
    } catch (err: any) {
      console.error('Error reordering menu items:', err);
      triggerToast('Gagal menyimpan urutan baru: ' + getErrorMessage(err), 'error');
    } finally {
      setDraggedItemId(null);
    }
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-4xl"
    >
      {/* Toast Notifications */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {localToasts.map(t => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-3 animate-slide-in pointer-events-auto bg-white ${
              t.type === 'success' 
                ? 'border-emerald-100 text-emerald-800 bg-emerald-50/90' 
                : 'border-rose-100 text-rose-800 bg-rose-50/90'
            }`}
          >
            {t.type === 'success' ? (
              <div className="p-1 bg-emerald-500 text-white rounded-full"><Check className="w-4 h-4" /></div>
            ) : (
              <div className="p-1 bg-rose-500 text-white rounded-full"><AlertCircle className="w-4 h-4" /></div>
            )}
            <div className="flex-1">{t.message}</div>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Kelola Menu Navigasi</h1>
          <p className="text-xs text-slate-500 mt-1">Atur menu link, submenu dropdown, icon, dan urutan letak secara visual</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={refresh}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-600 flex items-center gap-2 text-sm font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {!isEditing && (
            <button
              onClick={() => {
                setCurrentItem({ is_visible: true, open_in_new_tab: false, order_index: allItems.length });
                setIsEditing(true);
              }}
              className="bg-[#0057C2] hover:bg-[#003B8E] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah Menu Link
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-lg space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <button 
                onClick={() => { setIsEditing(false); setCurrentItem({}); }}
                className="p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-500"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              {currentItem.id ? 'Edit Menu Link' : 'Tambah Menu Link Baru'}
            </h2>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Label Menu</label>
                <input 
                  required 
                  type="text"
                  placeholder="Misal: Profil, Jurusan, SPMB 2026"
                  value={currentItem.label || ''} 
                  onChange={e => setCurrentItem({...currentItem, label: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all text-sm font-medium" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">URL / Link Target</label>
                <input 
                  required 
                  type="text"
                  placeholder="Misal: spmb, #profil, http://google.com"
                  value={currentItem.url || ''} 
                  onChange={e => setCurrentItem({...currentItem, url: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all text-sm font-mono" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Parent Menu (Submenu dropdown)</label>
                <select 
                  value={currentItem.parent_id || ''} 
                  onChange={e => setCurrentItem({...currentItem, parent_id: e.target.value || null})} 
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white text-sm"
                >
                  <option value="">-- Menu Utama (No Parent) --</option>
                  {availableParents
                    .filter(p => p.id !== currentItem.id) // Cannot be its own parent
                    .map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))
                  }
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Icon (Lucide React)</label>
                <select 
                  value={currentItem.icon || ''} 
                  onChange={e => setCurrentItem({...currentItem, icon: e.target.value || null})} 
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white text-sm"
                >
                  <option value="">-- Tanpa Icon --</option>
                  {availableIcons.map(iconName => (
                    <option key={iconName} value={iconName}>{iconName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Tampilkan ke Publik</h4>
                  <p className="text-[11px] text-slate-500">Atur visibilitas link navigasi ini</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentItem({...currentItem, is_visible: !(currentItem.is_visible ?? true)})}
                  className={`relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    (currentItem.is_visible ?? true) ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      (currentItem.is_visible ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Buka di Tab Baru</h4>
                  <p className="text-[11px] text-slate-500">Tambahkan target="_blank" pada tautan</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentItem({...currentItem, open_in_new_tab: !(currentItem.open_in_new_tab ?? false)})}
                  className={`relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    currentItem.open_in_new_tab ? 'bg-[#0057C2]' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      currentItem.open_in_new_tab ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-50 pt-4 mt-6">
              <button
                type="button"
                onClick={() => { setIsEditing(false); setCurrentItem({}); }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#0057C2] hover:bg-[#003B8E] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Simpan Menu
              </button>
            </div>
          </form>
        </motion.div>
      ) : loading && menuTree.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-20 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#0057C2]" />
          <span className="text-sm text-slate-500 font-medium">Memuat navigasi...</span>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center text-rose-700">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
          <h4 className="font-bold">Gagal Memuat Navigasi</h4>
          <p className="text-sm text-rose-600 mt-1">{error}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 leading-relaxed flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#0057C2] shrink-0" />
            <span><strong>Petunjuk:</strong> Tarik dan letakkan (Drag and Drop) item menggunakan handle sebelah kiri untuk mengatur urutan susunan link navigasi secara langsung. Urutan submenu bisa diatur di dalam baris parent masing-masing.</span>
          </div>

          <div className="space-y-3">
            {menuTree.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isDragged = draggedItemId === item.id;

              return (
                <div 
                  key={item.id}
                  className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden transition-all duration-200 ${
                    isDragged ? 'opacity-40 border-dashed border-blue-300 bg-blue-50/20' : ''
                  }`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDragOver={(e) => handleDragOver(e, item.id)}
                  onDrop={(e) => handleDrop(e, item.id, null)}
                  onDragEnd={handleDragEnd}
                >
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Drag Handle */}
                      <div className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-50">
                        <GripVertical className="w-4 h-4" />
                      </div>

                      {/* Info */}
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="font-bold text-slate-900 text-sm truncate">{item.label}</span>
                        <span className="font-mono text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded truncate">{item.url}</span>
                        
                        {item.icon && (
                          <span className="bg-blue-50 text-blue-700 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                            ★ {item.icon}
                          </span>
                        )}

                        {!item.is_visible && (
                          <span className="bg-slate-100 text-slate-500 font-bold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                            <EyeOff className="w-3 h-3" /> Hidden
                          </span>
                        )}

                        {item.open_in_new_tab && (
                          <span className="bg-amber-50 text-amber-700 font-bold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                            <ExternalLink className="w-3 h-3" /> New Tab
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => { setCurrentItem(item); setIsEditing(true); }}
                        className="p-2 rounded-xl text-slate-500 hover:text-[#0057C2] hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                        title="Ubah Menu"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
                        title="Hapus Menu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Submenu Children rendering */}
                  {hasChildren && (
                    <div className="bg-slate-50/50 border-t border-slate-50/80 px-4 py-2 space-y-2">
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 px-8 py-1">Submenu Dropdown ({item.children?.length})</div>
                      <div className="space-y-1.5 pl-8">
                        {item.children?.map((sub) => {
                          const isSubDragged = draggedItemId === sub.id;
                          return (
                            <div
                              key={sub.id}
                              className={`bg-white rounded-xl border border-slate-100 p-2.5 flex items-center justify-between gap-4 transition-all ${
                                isSubDragged ? 'opacity-40 border-dashed border-blue-300' : ''
                              }`}
                              draggable
                              onDragStart={(e) => {
                                e.stopPropagation(); // Avoid triggering parent drag
                                handleDragStart(e, sub.id);
                              }}
                              onDragOver={(e) => handleDragOver(e, sub.id)}
                              onDrop={(e) => {
                                e.stopPropagation(); // Avoid triggering parent drop
                                handleDrop(e, sub.id, item.id);
                              }}
                              onDragEnd={handleDragEnd}
                            >
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-0.5">
                                  <GripVertical className="w-3.5 h-3.5" />
                                </div>
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className="font-semibold text-slate-800 text-xs truncate">{sub.label}</span>
                                  <span className="font-mono text-[9px] text-slate-400 truncate">{sub.url}</span>
                                  {sub.icon && (
                                    <span className="bg-slate-100 text-slate-500 font-mono text-[8px] px-1 py-0.5 rounded shrink-0">
                                      {sub.icon}
                                    </span>
                                  )}
                                  {!sub.is_visible && (
                                    <span className="bg-slate-100 text-slate-400 text-[8px] px-1 py-0.5 rounded shrink-0">
                                      Hidden
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => { setCurrentItem(sub); setIsEditing(true); }}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#0057C2] hover:bg-slate-50 transition-all"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDelete(sub)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!itemToDelete}
        title="Hapus Menu Navigasi"
        description={`Apakah Anda yakin ingin menghapus menu "${itemToDelete?.label}"? Semua submenu di dalamnya juga akan kehilangan relasi parent.`}
        loading={deleting}
        onCancel={() => setItemToDelete(null)}
        onConfirm={confirmDeleteMenu}
      />
    </motion.div>
  );
}
export default ManageMenuPage;
