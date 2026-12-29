import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Loader2, Trash2, Plus } from 'lucide-react';
import { SchoolProfile } from '../../hooks/useSchoolProfile';
import { ImagePickerField } from '../../components/admin/ImagePickerField';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

interface ProfileData extends SchoolProfile {
  id: string;
}

export function ManageProfile() {
  const [profile, setProfile] = useState<Partial<ProfileData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    setLoading(true);
    try {
      const data = await api.get<Record<string, any> | null>('/api/school-profile');
      if (data) {
        setProfile({
          id: data.id,
          badgeText: data.badge_text ?? '',
          title: data.title ?? '',
          paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
          imageUrl: data.image_url ?? '',
          stats: Array.isArray(data.stats) ? data.stats : [],
          benefits: Array.isArray(data.benefits) ? data.benefits : [],
          videoProfileUrl: data.video_profile_url ?? '',
          moreInfoButtonText: data.more_info_button_text ?? '',
          videoButtonText: data.video_button_text ?? '',
        });
      }
    } catch (err) {
      console.warn('Failed to fetch school profile:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      badge_text: profile.badgeText,
      title: profile.title,
      paragraphs: profile.paragraphs,
      image_url: profile.imageUrl,
      stats: profile.stats,
      benefits: profile.benefits,
      video_profile_url: profile.videoProfileUrl,
      more_info_button_text: profile.moreInfoButtonText,
      video_button_text: profile.videoButtonText,
    };

    try {
      const saved = await api.put<Record<string, any>>('/api/school-profile', payload);
      if (saved?.id) setProfile((prev) => ({ ...prev, id: saved.id }));
      showToast('Profil sekolah berhasil disimpan.');
    } catch (err) {
      showToast('Gagal menyimpan: ' + getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  const handleArrayChange = (field: 'paragraphs', value: string) => {
    setProfile({ ...profile, [field]: value.split('\n').filter(s => s.trim()) });
  };

  const handleStatChange = (index: number, field: string, value: string) => {
    const newStats = [...(profile.stats || [])];
    newStats[index] = { ...newStats[index], [field]: value };
    setProfile({ ...profile, stats: newStats });
  };
  
  const addStat = () => {
    setProfile({ ...profile, stats: [...(profile.stats || []), { number: '', label: '', iconName: '' }] });
  };
  
  const removeStat = (index: number) => {
    const newStats = [...(profile.stats || [])];
    newStats.splice(index, 1);
    setProfile({ ...profile, stats: newStats });
  };

  const handleBenefitChange = (index: number, field: string, value: string) => {
    const newBenefits = [...(profile.benefits || [])];
    newBenefits[index] = { ...newBenefits[index], [field]: value };
    setProfile({ ...profile, benefits: newBenefits });
  };
  
  const addBenefit = () => {
    setProfile({ ...profile, benefits: [...(profile.benefits || []), { title: '', desc: '' }] });
  };
  
  const removeBenefit = (index: number) => {
    const newBenefits = [...(profile.benefits || [])];
    newBenefits.splice(index, 1);
    setProfile({ ...profile, benefits: newBenefits });
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" /></div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">Kelola Profil Sekolah</h1>
      </div>

      <div className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Badge Text</label>
              <input value={profile.badgeText || ''} onChange={e => setProfile({...profile, badgeText: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1263D6]/20 focus:border-[#1263D6] text-sm" />
            </div>
            <div>
              <ImagePickerField
                label="Gambar Profil Sekolah"
                value={profile.imageUrl || ''}
                onChange={url => setProfile({...profile, imageUrl: url})}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Profil</label>
            <input value={profile.title || ''} onChange={e => setProfile({...profile, title: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Paragraf Deskripsi (Pisahkan dgn Baris Baru)</label>
            <textarea rows={6} value={(profile.paragraphs || []).join('\n')} onChange={e => handleArrayChange('paragraphs', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">URL Video Profil (YouTube ID)</label>
            <input value={profile.videoProfileUrl || ''} onChange={e => setProfile({...profile, videoProfileUrl: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tombol Selengkapnya</label>
              <input value={profile.moreInfoButtonText || ''} onChange={e => setProfile({...profile, moreInfoButtonText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tombol Video</label>
              <input value={profile.videoButtonText || ''} onChange={e => setProfile({...profile, videoButtonText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">Statistik (Stats)</h3>
              <button type="button" onClick={addStat} className="flex items-center gap-1 text-sm text-[#0057C2] hover:text-[#003B8E] font-medium">
                <Plus className="w-4 h-4" /> Tambah Stat
              </button>
            </div>
            <div className="space-y-3">
              {(profile.stats || []).map((stat, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Angka</label>
                      <input value={stat.number || ''} onChange={e => handleStatChange(idx, 'number', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="10+" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Label</label>
                      <input value={stat.label || ''} onChange={e => handleStatChange(idx, 'label', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="Mitra Industri" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Icon (Lucide)</label>
                      <input value={stat.iconName || ''} onChange={e => handleStatChange(idx, 'iconName', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="Users" />
                    </div>
                  </div>
                  <button type="button" onClick={() => removeStat(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              {(!profile.stats || profile.stats.length === 0) && (
                <div className="text-sm text-slate-500 italic">Belum ada statistik.</div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">Keunggulan (Benefits)</h3>
              <button type="button" onClick={addBenefit} className="flex items-center gap-1 text-sm text-[#0057C2] hover:text-[#003B8E] font-medium">
                <Plus className="w-4 h-4" /> Tambah Keunggulan
              </button>
            </div>
            <div className="space-y-3">
              {(profile.benefits || []).map((benefit, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Judul</label>
                      <input value={benefit.title || ''} onChange={e => handleBenefitChange(idx, 'title', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="Fasilitas Modern" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Deskripsi Singkat</label>
                      <input value={benefit.desc || ''} onChange={e => handleBenefitChange(idx, 'desc', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" placeholder="Deskripsi..." />
                    </div>
                  </div>
                  <button type="button" onClick={() => removeBenefit(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              {(!profile.benefits || profile.benefits.length === 0) && (
                <div className="text-sm text-slate-500 italic">Belum ada keunggulan.</div>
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
