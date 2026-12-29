import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Loader2, Trash2, Plus } from 'lucide-react';
import { HeroContent } from '../../hooks/useHeroContent';
import { ImagePickerField } from '../../components/admin/ImagePickerField';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

interface HeroData extends HeroContent {
  id: string;
}

export function ManageHero() {
  const [hero, setHero] = useState<Partial<HeroData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    fetchHero();
  }, []);

  async function fetchHero() {
    setLoading(true);
    try {
      const data = await api.get<Record<string, any> | null>('/api/hero-content');
      if (data) {
        setHero({
          id: data.id,
          badgeText: data.badge_text ?? '',
          titleLine1: data.title_line1 ?? '',
          titleLine2: data.title_line2 ?? '',
          description: data.description ?? '',
          ctaText: data.cta_text ?? '',
          secondaryCtaText: data.secondary_cta_text ?? '',
          accreditationGrade: data.accreditation_grade ?? '',
          accreditationLabel: data.accreditation_label ?? '',
          bgImageUrl: data.bg_image_url ?? '',
          floatingBadges: Array.isArray(data.floating_badges) ? data.floating_badges : [],
          systemNotice: data.system_notice ?? '',
        });
      }
    } catch (err) {
      console.warn('Failed to fetch hero:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      badge_text: hero.badgeText,
      title_line1: hero.titleLine1,
      title_line2: hero.titleLine2,
      description: hero.description,
      cta_text: hero.ctaText,
      secondary_cta_text: hero.secondaryCtaText,
      accreditation_grade: hero.accreditationGrade,
      accreditation_label: hero.accreditationLabel,
      bg_image_url: hero.bgImageUrl,
      floating_badges: hero.floatingBadges,
      system_notice: hero.systemNotice,
    };

    try {
      const saved = await api.put<Record<string, any>>('/api/hero-content', payload);
      if (saved?.id) setHero((prev) => ({ ...prev, id: saved.id }));
      showToast('Konten Hero berhasil disimpan.');
    } catch (err) {
      showToast('Gagal menyimpan: ' + getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  const handleBadgeChange = (index: number, field: string, value: string) => {
    const newBadges = [...(hero.floatingBadges || [])];
    newBadges[index] = { ...newBadges[index], [field]: value };
    setHero({ ...hero, floatingBadges: newBadges });
  };
  
  const addBadge = () => {
    setHero({ ...hero, floatingBadges: [...(hero.floatingBadges || []), { text: '', iconName: '' }] });
  };
  
  const removeBadge = (index: number) => {
    const newBadges = [...(hero.floatingBadges || [])];
    newBadges.splice(index, 1);
    setHero({ ...hero, floatingBadges: newBadges });
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" /></div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">Kelola Hero Content</h1>
      </div>

      <div className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Badge Text</label>
              <input value={hero.badgeText || ''} onChange={e => setHero({...hero, badgeText: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2] text-sm" />
            </div>
            <div className="w-full">
              <ImagePickerField 
                label="Background Image URL"
                value={hero.bgImageUrl || ''} 
                onChange={url => setHero({...hero, bgImageUrl: url})} 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title Line 1</label>
              <input value={hero.titleLine1 || ''} onChange={e => setHero({...hero, titleLine1: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title Line 2</label>
              <input value={hero.titleLine2 || ''} onChange={e => setHero({...hero, titleLine2: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Utama</label>
            <textarea rows={3} value={hero.description || ''} onChange={e => setHero({...hero, description: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tombol CTA Primary</label>
              <input value={hero.ctaText || ''} onChange={e => setHero({...hero, ctaText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tombol CTA Secondary</label>
              <input value={hero.secondaryCtaText || ''} onChange={e => setHero({...hero, secondaryCtaText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Label Akreditasi</label>
              <input value={hero.accreditationLabel || ''} onChange={e => setHero({...hero, accreditationLabel: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nilai Akreditasi</label>
              <input value={hero.accreditationGrade || ''} onChange={e => setHero({...hero, accreditationGrade: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">System Notice (Footer bawah hero)</label>
            <input value={hero.systemNotice || ''} onChange={e => setHero({...hero, systemNotice: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
          </div>

          <div className="border-t border-slate-100 pt-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">Floating Badges</h3>
              <button type="button" onClick={addBadge} className="flex items-center gap-1 text-sm text-[#0057C2] hover:text-[#003B8E] font-medium">
                <Plus className="w-4 h-4" /> Tambah Badge
              </button>
            </div>
            <div className="space-y-3">
              {(hero.floatingBadges || []).map((badge, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Teks Badge</label>
                      <input value={badge.text || ''} onChange={e => handleBadgeChange(idx, 'text', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="Pemkab Tana Tidung" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Icon (Lucide)</label>
                      <input value={badge.iconName || ''} onChange={e => handleBadgeChange(idx, 'iconName', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="School" />
                    </div>
                  </div>
                  <button type="button" onClick={() => removeBadge(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              {(!hero.floatingBadges || hero.floatingBadges.length === 0) && (
                <div className="text-sm text-slate-500 italic">Belum ada badge.</div>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button type="submit" disabled={saving} className="bg-[#0057C2] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#003B8E] disabled:opacity-50">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
