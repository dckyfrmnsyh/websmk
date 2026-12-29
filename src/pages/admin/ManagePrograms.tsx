import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { ProgramDetail } from '../../types';
import { CrudTable, CrudColumn, FormCard } from '../../components/admin/CrudTable';
import { Calendar, HelpCircle } from 'lucide-react';
import { ImagePickerField } from '../../components/admin/ImagePickerField';
import { AdminToastContainer, toLocalDateTimeInput, useAdminToast } from '../../components/admin/AdminFeedback';

export function ManagePrograms() {
  const [programs, setPrograms] = useState<ProgramDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProgram, setCurrentProgram] = useState<Partial<ProgramDetail>>({});
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    fetchPrograms();
  }, []);

  async function fetchPrograms() {
    setLoading(true);
    try {
      // Fetch all programs regardless of status for the admin panel
      const data = await api.get<Record<string, any>[]>('/api/programs?status=all');
      if (Array.isArray(data)) {
        setPrograms(
          data.map((item) => ({
            ...item,
            lightBg: item.light_bg,
            iconName: item.icon_name,
            imgUrl: item.img_url,
            status: item.status,
            published_at: item.published_at,
          })) as ProgramDetail[]
        );
      }
    } catch (err) {
      console.warn('Failed to fetch programs:', err);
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

      await api.put(`/api/programs/${encodeURIComponent(id)}`, payload);
      showToast(newStatus === 'published' ? 'Program berhasil ditayangkan.' : 'Program dikembalikan ke Draft.');
      fetchPrograms();
    } catch (err: any) {
      showToast(`Gagal mengubah status publikasi: ${getErrorMessage(err)}`, 'error');
    }
  }

  async function handleDelete(item: ProgramDetail) {
    try {
      await api.delete(`/api/programs/${encodeURIComponent(item.id)}`);
      showToast('Program keahlian berhasil dihapus.');
      fetchPrograms();
    } catch (err: any) {
      console.error('Error delete program:', err);
      showToast(`Gagal menghapus program: ${getErrorMessage(err)}`, 'error');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: currentProgram.name,
      slug: currentProgram.slug || currentProgram.name?.toLowerCase().replace(/\s+/g, '-'),
      tagline: currentProgram.tagline,
      desc: currentProgram.desc,
      color: currentProgram.color,
      light_bg: currentProgram.lightBg || 'bg-blue-50',
      icon_name: currentProgram.iconName || 'Monitor',
      img_url: currentProgram.imgUrl || '',
      prospects: currentProgram.prospects || [],
      skills: currentProgram.skills || [],
      features: currentProgram.features || [],
      status: currentProgram.status || 'published',
      published_at: currentProgram.published_at || new Date().toISOString(),
    };

    try {
      if (currentProgram.id) {
        await api.put(`/api/programs/${encodeURIComponent(currentProgram.id)}`, payload);
      } else {
        await api.post('/api/programs', payload);
      }
      showToast(currentProgram.id ? 'Program keahlian berhasil diperbarui.' : 'Program keahlian baru berhasil ditambahkan.');
      setIsEditing(false);
      setCurrentProgram({});
      fetchPrograms();
    } catch (err: any) {
      console.error('Error save program:', err);
      showToast(`Gagal menyimpan program: ${getErrorMessage(err)}`, 'error');
    } finally {
      setSaving(false);
    }
  }

  const handleArrayChange = (field: keyof ProgramDetail, value: string) => {
    setCurrentProgram({ ...currentProgram, [field]: value.split('\n').filter(s => s.trim()) });
  };

  const columns: CrudColumn<ProgramDetail>[] = [
    {
      key: 'name',
      label: 'Nama Program',
      render: (prog) => (
        <div className="font-semibold text-slate-950 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: prog.color }}></span>
          {prog.name}
        </div>
      )
    },
    {
      key: 'tagline',
      label: 'Tagline',
      render: (prog) => <span className="text-slate-500 font-light truncate max-w-xs block">{prog.tagline}</span>
    },
    {
      key: 'status',
      label: 'Status & Publikasi',
      render: (prog) => {
        const isScheduled = prog.status === 'published' && prog.published_at && new Date(prog.published_at) > new Date();
        return (
          <div className="flex items-center gap-3">
            {/* Status Badge */}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
              prog.status === 'published' 
                ? isScheduled 
                  ? 'bg-sky-50 text-sky-700 border border-sky-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : prog.status === 'draft'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                prog.status === 'published' 
                  ? isScheduled ? 'bg-sky-500' : 'bg-emerald-500'
                  : prog.status === 'draft' ? 'bg-amber-500' : 'bg-slate-400'
              }`}></span>
              {prog.status === 'published' 
                ? isScheduled ? 'Terjadwal' : 'Published'
                : prog.status === 'draft' ? 'Draft' : 'Archived'
              }
            </span>

            {/* Quick Actions */}
            <div className="flex gap-1.5 shrink-0">
              {prog.status !== 'published' && (
                <button 
                  onClick={() => handleQuickPublish(prog.id, 'published')}
                  className="px-2 py-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-100 transition-all cursor-pointer"
                  title="Aktifkan Jurusan Ini"
                >
                  Publish Now
                </button>
              )}
              {prog.status === 'published' && (
                <button 
                  onClick={() => handleQuickPublish(prog.id, 'draft')}
                  className="px-2 py-1 text-[10px] font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-all cursor-pointer"
                  title="Set ke Draft"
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
    const formattedPublishedAt = toLocalDateTimeInput(currentProgram.published_at);

    return (
      <>
        <AdminToastContainer toasts={toasts} onClose={removeToast} />
        <FormCard
          title={currentProgram.id ? 'Ubah Program Keahlian' : 'Tambah Program Keahlian'}
          onCancel={() => setIsEditing(false)}
          onSubmit={handleSave}
          saving={saving}
        >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Program</label>
            <input required value={currentProgram.name || ''} onChange={e => setCurrentProgram({...currentProgram, name: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tagline Singkat</label>
            <input required value={currentProgram.tagline || ''} onChange={e => setCurrentProgram({...currentProgram, tagline: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status Publikasi Jurusan</label>
            <select required value={currentProgram.status || 'published'} onChange={e => setCurrentProgram({...currentProgram, status: e.target.value as any})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white font-semibold">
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
              onChange={e => setCurrentProgram({...currentProgram, published_at: e.target.value ? new Date(e.target.value).toISOString() : undefined})} 
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Lengkap Jurusan</label>
          <textarea required rows={3} value={currentProgram.desc || ''} onChange={e => setCurrentProgram({...currentProgram, desc: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Warna Aksen Jurusan (Hex)</label>
            <input required value={currentProgram.color || ''} onChange={e => setCurrentProgram({...currentProgram, color: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Light Background Class (Tailwind)</label>
            <input required value={currentProgram.lightBg || ''} onChange={e => setCurrentProgram({...currentProgram, lightBg: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Icon (Lucide Icon)</label>
            <input required value={currentProgram.iconName || ''} onChange={e => setCurrentProgram({...currentProgram, iconName: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
        </div>

        <div>
          <ImagePickerField
            label="URL Cover Ilustrasi Detail"
            required
            value={currentProgram.imgUrl || ''}
            onChange={url => setCurrentProgram({...currentProgram, imgUrl: url})}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Prospek Karir (Baris Baru)</label>
            <textarea rows={4} value={(currentProgram.prospects || []).join('\n')} onChange={e => handleArrayChange('prospects', e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Kompetensi Diajarkan (Baris Baru)</label>
            <textarea rows={4} value={(currentProgram.skills || []).join('\n')} onChange={e => handleArrayChange('skills', e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Fasilitas Keunggulan (Baris Baru)</label>
            <textarea rows={4} value={(currentProgram.features || []).join('\n')} onChange={e => handleArrayChange('features', e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all" />
          </div>
        </div>

        {currentProgram.status === 'published' && currentProgram.published_at && new Date(currentProgram.published_at) > new Date() && (
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 flex gap-2.5 items-start mt-2">
            <HelpCircle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div className="text-xs text-sky-700">
              <span className="font-bold">Info Penjadwalan:</span> Program keahlian ini diset ke <strong>Published</strong> dengan tanggal tayang di masa depan. Jurusan ini baru akan muncul di situs publik setelah tanggal tersebut tercapai.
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
      <CrudTable<ProgramDetail>
        title="Kelola Program Keahlian (Jurusan)"
        data={programs}
        columns={columns}
        loading={loading}
        onCreate={() => { setCurrentProgram({ status: 'published' }); setIsEditing(true); }}
        onEdit={(item) => { setCurrentProgram(item); setIsEditing(true); }}
        onDelete={handleDelete}
        createLabel="Tambah Program"
      />
    </>
  );
}
export default ManagePrograms;
