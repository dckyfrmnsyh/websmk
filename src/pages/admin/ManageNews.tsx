import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Loader2 } from 'lucide-react';
import { NewsContent } from '../../hooks/useNewsContent';
import { CMS_DATA } from '../../data/cms';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

interface NewsData extends NewsContent {
  id?: string;
}

export function ManageNews() {
  const [news, setNews] = useState<NewsData>(CMS_DATA.news);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    async function fetchNews() {
      try {
        const data = await api.get<Record<string, any> | null>('/api/news-content');
        if (data) {
          setNews({
            id: data.id,
            badgeText: data.badge_text ?? '',
            title: data.title ?? '',
            description: data.description ?? '',
            newsletterTitle: data.newsletter_title ?? '',
            newsletterDescription: data.newsletter_description ?? '',
            newsletterPlaceholder: data.newsletter_placeholder ?? '',
            newsletterCta: data.newsletter_cta ?? '',
            newsletterSuccessMessage: data.newsletter_success_message ?? '',
          });
        }
      } catch (err) {
        console.warn('Error loading News content, using local fallback:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!news) return;
    setSaving(true);

    const dataToSave = news;
    const payload = {
      badge_text: dataToSave.badgeText,
      title: dataToSave.title,
      description: dataToSave.description,
      newsletter_title: dataToSave.newsletterTitle,
      newsletter_description: dataToSave.newsletterDescription,
      newsletter_placeholder: dataToSave.newsletterPlaceholder,
      newsletter_cta: dataToSave.newsletterCta,
      newsletter_success_message: dataToSave.newsletterSuccessMessage
    };

    try {
      const saved = await api.put<Record<string, any>>('/api/news-content', payload);
      if (saved?.id) setNews((prev) => ({ ...prev, id: saved.id } as NewsData));
      showToast('Metadata berita berhasil disimpan.');
    } catch (err) {
      showToast('Gagal menyimpan: ' + getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" /></div>;
  if (!news) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">Kelola Metadata Berita</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Badge Teks</label>
            <input required value={news.badgeText || ''} onChange={e => setNews({...news, badgeText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Seksi</label>
            <input required value={news.title || ''} onChange={e => setNews({...news, title: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
          <textarea required rows={2} value={news.description || ''} onChange={e => setNews({...news, description: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>

        <h3 className="text-lg font-bold text-slate-800 mt-6 pt-6 border-t border-slate-100">Newsletter Form</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Newsletter</label>
            <input required value={news.newsletterTitle || ''} onChange={e => setNews({...news, newsletterTitle: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Teks Tombol (CTA)</label>
            <input required value={news.newsletterCta || ''} onChange={e => setNews({...news, newsletterCta: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Newsletter</label>
          <textarea required rows={2} value={news.newsletterDescription || ''} onChange={e => setNews({...news, newsletterDescription: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Placeholder Input Email</label>
            <input required value={news.newsletterPlaceholder || ''} onChange={e => setNews({...news, newsletterPlaceholder: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Pesan Sukses (Setelah Langganan)</label>
            <input required value={news.newsletterSuccessMessage || ''} onChange={e => setNews({...news, newsletterSuccessMessage: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>

        <div className="pt-6">
          <button type="submit" disabled={saving} className="bg-[#0057C2] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#003B8E] disabled:opacity-50">
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
