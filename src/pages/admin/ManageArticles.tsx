import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Article } from '../../types';
import { CrudTable, CrudColumn, FormCard } from '../../components/admin/CrudTable';
import { Calendar, HelpCircle } from 'lucide-react';
import { ImagePickerField } from '../../components/admin/ImagePickerField';
import { AdminToastContainer, toLocalDateTimeInput, useAdminToast } from '../../components/admin/AdminFeedback';

export function ManageArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentArticle, setCurrentArticle] = useState<Partial<Article>>({});
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    setLoading(true);
    try {
      // In Admin page, we want to retrieve ALL articles regardless of status
      const data = await api.get<Article[]>('/api/articles?status=all');
      if (Array.isArray(data)) {
        setArticles(
          data.map((item) => ({
            ...item,
            imageUrl: item.image_url,
            image_url: undefined,
          }))
        );
      }
    } catch (err) {
      console.warn('Failed to fetch articles:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickPublish(id: string, newStatus: 'published' | 'draft') {
    try {
      const payload: Record<string, any> = { status: newStatus };
      if (newStatus === 'published') {
        payload.published_at = new Date().toISOString();
      }

      await api.put(`/api/articles/${encodeURIComponent(id)}`, payload);
      showToast(newStatus === 'published' ? 'Artikel berhasil ditayangkan.' : 'Artikel dikembalikan ke Draft.');
      fetchArticles();
    } catch (err: any) {
      showToast(`Gagal mengubah status publikasi: ${getErrorMessage(err)}`, 'error');
    }
  }

  async function handleDelete(item: Article) {
    try {
      await api.delete(`/api/articles/${encodeURIComponent(item.id)}`);
      showToast('Artikel berhasil dihapus.');
      fetchArticles();
    } catch (err: any) {
      console.error('Error delete article:', err);
      showToast(`Gagal menghapus artikel: ${getErrorMessage(err)}`, 'error');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: currentArticle.title,
      summary: currentArticle.summary,
      content: currentArticle.content,
      category: currentArticle.category || 'Informasi',
      date: currentArticle.date || new Date().toISOString().split('T')[0],
      image_url: currentArticle.imageUrl || '',
      status: currentArticle.status || 'published',
      published_at: currentArticle.published_at || new Date().toISOString(),
    };

    try {
      if (currentArticle.id) {
        await api.put(`/api/articles/${encodeURIComponent(currentArticle.id)}`, payload);
      } else {
        await api.post('/api/articles', payload);
      }
      showToast(currentArticle.id ? 'Artikel berhasil diperbarui.' : 'Artikel baru berhasil ditambahkan.');
      setIsEditing(false);
      setCurrentArticle({});
      fetchArticles();
    } catch (err: any) {
      console.error('Error save article:', err);
      showToast(`Gagal menyimpan artikel: ${getErrorMessage(err)}`, 'error');
    } finally {
      setSaving(false);
    }
  }

  const columns: CrudColumn<Article>[] = [
    {
      key: 'title',
      label: 'Judul',
      render: (art) => (
        <div className="max-w-md min-w-[200px]">
          <div className="font-semibold text-slate-900 line-clamp-1">{art.title}</div>
          <div className="text-slate-400 truncate text-xs mt-0.5">{art.summary}</div>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Kategori',
      render: (art) => <span className="bg-slate-100 px-2 py-0.5 rounded-lg text-xs font-semibold text-slate-600">{art.category}</span>
    },
    {
      key: 'status',
      label: 'Status & Publikasi',
      render: (art) => {
        const isScheduled = art.status === 'published' && art.published_at && new Date(art.published_at) > new Date();
        return (
          <div className="flex items-center gap-3">
            {/* Status Badge */}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
              art.status === 'published' 
                ? isScheduled 
                  ? 'bg-sky-50 text-sky-700 border border-sky-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : art.status === 'draft'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                art.status === 'published' 
                  ? isScheduled ? 'bg-sky-500' : 'bg-emerald-500'
                  : art.status === 'draft' ? 'bg-amber-500' : 'bg-slate-400'
              }`}></span>
              {art.status === 'published' 
                ? isScheduled ? 'Terjadwal' : 'Published'
                : art.status === 'draft' ? 'Draft' : 'Archived'
              }
            </span>

            {/* Quick action publish buttons */}
            <div className="flex gap-1.5 shrink-0">
              {art.status !== 'published' && (
                <button 
                  onClick={() => handleQuickPublish(art.id, 'published')}
                  className="px-2 py-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-100 transition-all cursor-pointer"
                  title="Tayangkan Sekarang"
                >
                  Publish Now
                </button>
              )}
              {art.status === 'published' && (
                <button 
                  onClick={() => handleQuickPublish(art.id, 'draft')}
                  className="px-2 py-1 text-[10px] font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-all cursor-pointer"
                  title="Kembalikan ke Draft"
                >
                  Unpublish
                </button>
              )}
            </div>
          </div>
        );
      }
    }
  ];

  if (isEditing) {
    const formattedPublishedAt = toLocalDateTimeInput(currentArticle.published_at);

    return (
      <>
        <AdminToastContainer toasts={toasts} onClose={removeToast} />
        <FormCard
          title={currentArticle.id ? 'Ubah Artikel' : 'Tambah Artikel'}
          onCancel={() => setIsEditing(false)}
          onSubmit={handleSave}
          saving={saving}
        >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Artikel</label>
            <input required value={currentArticle.title || ''} onChange={e => setCurrentArticle({...currentArticle, title: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
            <select required value={currentArticle.category || 'Informasi'} onChange={e => setCurrentArticle({...currentArticle, category: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white">
              <option value="Informasi">Informasi</option>
              <option value="Kegiatan">Kegiatan</option>
              <option value="Prestasi">Prestasi</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status Publikasi</label>
            <select required value={currentArticle.status || 'published'} onChange={e => setCurrentArticle({...currentArticle, status: e.target.value as any})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white font-semibold">
              <option value="draft">📁 Draft (Draf Internal)</option>
              <option value="published">🟢 Published (Tayangkan Publik)</option>
              <option value="archived">🗄️ Archived (Arsip)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Calendar className="w-4 h-4 text-slate-500" /> Jadwalkan Tayang (Opsional)
            </label>
            <input 
              type="datetime-local" 
              value={formattedPublishedAt} 
              onChange={e => setCurrentArticle({...currentArticle, published_at: e.target.value ? new Date(e.target.value).toISOString() : undefined})} 
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Teks (Ditampilkan di Kartu)</label>
            <input required type="date" value={currentArticle.date || ''} onChange={e => setCurrentArticle({...currentArticle, date: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <ImagePickerField
              label="Gambar Cover Artikel"
              required
              value={currentArticle.imageUrl || ''}
              onChange={url => setCurrentArticle({...currentArticle, imageUrl: url})}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Ringkasan Singkat (Summary)</label>
          <textarea required rows={2} value={currentArticle.summary || ''} onChange={e => setCurrentArticle({...currentArticle, summary: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Konten Lengkap</label>
          <textarea required rows={8} value={currentArticle.content || ''} onChange={e => setCurrentArticle({...currentArticle, content: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all font-light leading-relaxed" />
        </div>

        {currentArticle.status === 'published' && currentArticle.published_at && new Date(currentArticle.published_at) > new Date() && (
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 flex gap-2.5 items-start mt-2">
            <HelpCircle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div className="text-xs text-sky-700">
              <span className="font-bold">Info Penjadwalan:</span> Artikel ini diset ke <strong>Published</strong> dengan tanggal tayang di masa depan. Artikel baru akan benar-benar muncul di beranda publik setelah waktu tersebut tercapai.
            </div>
          </div>
        )}
      </FormCard>
      </>
    );
  }

  return (
    <>
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <CrudTable<Article>
        title="Kelola Artikel & Berita"
        data={articles}
        columns={columns}
        loading={loading}
        onCreate={() => { setCurrentArticle({ status: 'published', date: new Date().toISOString().split('T')[0] }); setIsEditing(true); }}
        onEdit={(item) => { setCurrentArticle(item); setIsEditing(true); }}
        onDelete={handleDelete}
        createLabel="Tambah Artikel"
      />
    </>
  );
}
export default ManageArticles;
