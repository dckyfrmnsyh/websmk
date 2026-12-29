import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { ContactContent } from '../../hooks/useContactContent';
import { CMS_DATA } from '../../data/cms';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

interface ContactData extends ContactContent {
  id?: string;
}

export function ManageContact() {
  const [contact, setContact] = useState<ContactData>(CMS_DATA.contact);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    async function fetchContact() {
      try {
        const data = await api.get<Record<string, any> | null>('/api/contact-content');
        if (data) {
          setContact({
            id: data.id,
            title: data.title ?? '',
            address: data.address ?? '',
            phone: data.phone ?? '',
            email: data.email ?? '',
            socials: Array.isArray(data.socials) ? data.socials : [],
          });
        }
      } catch (err) {
        console.warn('Error loading Contact content, using local fallback:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchContact();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!contact) return;
    setSaving(true);

    const payload = {
      title: contact.title,
      address: contact.address,
      phone: contact.phone,
      email: contact.email,
      socials: contact.socials
    };

    try {
      const saved = await api.put<Record<string, any>>('/api/contact-content', payload);
      if (saved?.id) setContact((prev) => ({ ...prev, id: saved.id } as ContactData));
      showToast('Informasi kontak berhasil disimpan.');
    } catch (err) {
      showToast('Gagal menyimpan: ' + getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  const handleSocialChange = (index: number, field: string, value: string) => {
    if (!contact) return;
    const newSocials = [...(contact.socials || [])];
    newSocials[index] = { ...newSocials[index], [field]: value };
    setContact({ ...contact, socials: newSocials });
  };
  
  const addSocial = () => {
    if (!contact) return;
    setContact({ ...contact, socials: [...(contact.socials || []), { id: '', name: '', link: '' }] });
  };
  
  const removeSocial = (index: number) => {
    if (!contact) return;
    const newSocials = [...(contact.socials || [])];
    newSocials.splice(index, 1);
    setContact({ ...contact, socials: newSocials });
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" /></div>;
  if (!contact) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">Kelola Kontak</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Judul</label>
          <input required value={contact.title || ''} onChange={e => setContact({...contact, title: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Alamat</label>
          <textarea required rows={3} value={contact.address || ''} onChange={e => setContact({...contact, address: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Telepon</label>
            <input required value={contact.phone || ''} onChange={e => setContact({...contact, phone: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input required type="email" value={contact.email || ''} onChange={e => setContact({...contact, email: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Media Sosial</h3>
            <button type="button" onClick={addSocial} className="flex items-center gap-1 text-sm text-[#0057C2] hover:text-[#003B8E] font-medium">
              <Plus className="w-4 h-4" /> Tambah Social
            </button>
          </div>
          <div className="space-y-3">
            {(contact.socials || []).map((social, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <div className="flex-1 grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">ID (contoh: facebook)</label>
                    <input value={social.id || ''} onChange={e => handleSocialChange(idx, 'id', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Nama Tampil</label>
                    <input value={social.name || ''} onChange={e => handleSocialChange(idx, 'name', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Link URL</label>
                    <input value={social.link || ''} onChange={e => handleSocialChange(idx, 'link', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                </div>
                <button type="button" onClick={() => removeSocial(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {(!contact.socials || contact.socials.length === 0) && (
              <div className="text-sm text-slate-500 italic">Belum ada media sosial.</div>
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
  );
}
