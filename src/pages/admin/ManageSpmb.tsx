import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { SpmbContent } from '../../hooks/useSpmbContent';
import { CMS_DATA } from '../../data/cms';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

interface SpmbData extends SpmbContent {
  id?: string;
}

export function ManageSpmb() {
  const [spmb, setSpmb] = useState<SpmbData>(CMS_DATA.spmb);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    async function fetchSpmb() {
      try {
        const data = await api.get<Record<string, any> | null>('/api/spmb-content');
        if (data) {
          setSpmb({
            id: data.id,
            badgeText: data.badge_text ?? '',
            title: data.title ?? '',
            targetYear: data.target_year ?? '',
            officialRegistrationUrl: data.official_registration_url ?? '',
            freeRegistrationLabel: data.free_registration_label ?? '',
            freeRegistrationValue: data.free_registration_value ?? '',
            description: data.description ?? '',
            scheduleTitle: data.schedule_title ?? '',
            schedules: Array.isArray(data.schedules) ? data.schedules : [],
            qrLabel: data.qr_label ?? '',
            qrSublabel: data.qr_sublabel ?? '',
            qrValue: data.qr_value ?? '',
            requirementsTitle: data.requirements_title ?? '',
            requirementsSubtitle: data.requirements_subtitle ?? '',
            documents: Array.isArray(data.documents) ? data.documents : [],
            checkStatusLabel: data.check_status_label ?? '',
            checkStatusNotice: data.check_status_notice ?? '',
          });
        }
      } catch (err) {
        console.warn('Error loading SPMB content, using local fallback:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchSpmb();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!spmb) return;
    setSaving(true);

    const dataToSave = spmb;
    const payload = {
      badge_text: dataToSave.badgeText,
      title: dataToSave.title,
      target_year: dataToSave.targetYear,
      official_registration_url: dataToSave.officialRegistrationUrl,
      free_registration_label: dataToSave.freeRegistrationLabel,
      free_registration_value: dataToSave.freeRegistrationValue,
      description: dataToSave.description,
      schedule_title: dataToSave.scheduleTitle,
      schedules: dataToSave.schedules,
      qr_label: dataToSave.qrLabel,
      qr_sublabel: dataToSave.qrSublabel,
      qr_value: dataToSave.qrValue,
      requirements_title: dataToSave.requirementsTitle,
      requirements_subtitle: dataToSave.requirementsSubtitle,
      documents: dataToSave.documents,
      check_status_label: dataToSave.checkStatusLabel,
      check_status_notice: dataToSave.checkStatusNotice,
    };

    try {
      const saved = await api.put<Record<string, any>>('/api/spmb-content', payload);
      if (saved?.id) setSpmb((prev) => ({ ...prev, id: saved.id } as SpmbData));
      showToast('Informasi SPMB berhasil disimpan.');
    } catch (err) {
      showToast('Gagal menyimpan: ' + getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  const handleArrayChange = (field: 'documents', value: string) => {
    if (!spmb) return;
    setSpmb({ ...spmb, [field]: value.split('\n').filter(s => s.trim()) });
  };

  const handleScheduleChange = (index: number, field: string, value: string) => {
    if (!spmb) return;
    const newSchedules = [...(spmb.schedules || [])];
    newSchedules[index] = { ...newSchedules[index], [field]: value };
    setSpmb({ ...spmb, schedules: newSchedules });
  };
  
  const addSchedule = () => {
    if (!spmb) return;
    setSpmb({ ...spmb, schedules: [...(spmb.schedules || []), { phase: '', dateRange: '', colorClass: '' }] });
  };
  
  const removeSchedule = (index: number) => {
    if (!spmb) return;
    const newSchedules = [...(spmb.schedules || [])];
    newSchedules.splice(index, 1);
    setSpmb({ ...spmb, schedules: newSchedules });
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" /></div>;
  if (!spmb) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">Kelola Info SPMB</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
        
        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Informasi Umum</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Badge Teks</label>
            <input required value={spmb.badgeText || ''} onChange={e => setSpmb({...spmb, badgeText: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Seksi</label>
            <input required value={spmb.title || ''} onChange={e => setSpmb({...spmb, title: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tahun Pelajaran (Target)</label>
            <input required value={spmb.targetYear || ''} onChange={e => setSpmb({...spmb, targetYear: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">URL Pendaftaran Resmi</label>
            <input required value={spmb.officialRegistrationUrl || ''} onChange={e => setSpmb({...spmb, officialRegistrationUrl: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Label Biaya Pendaftaran</label>
            <input required value={spmb.freeRegistrationLabel || ''} onChange={e => setSpmb({...spmb, freeRegistrationLabel: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nilai Biaya (contoh: 100% GRATIS)</label>
            <input required value={spmb.freeRegistrationValue || ''} onChange={e => setSpmb({...spmb, freeRegistrationValue: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Utama</label>
          <textarea required rows={2} value={spmb.description || ''} onChange={e => setSpmb({...spmb, description: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>

        <div className="border-t border-slate-100 pt-6 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Jadwal Seleksi</h3>
            <button type="button" onClick={addSchedule} className="flex items-center gap-1 text-sm text-[#0057C2] hover:text-[#003B8E] font-medium">
              <Plus className="w-4 h-4" /> Tambah Jadwal
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Box Jadwal</label>
            <input required value={spmb.scheduleTitle || ''} onChange={e => setSpmb({...spmb, scheduleTitle: e.target.value})} className="w-full mb-4 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div className="space-y-3">
            {(spmb.schedules || []).map((sch, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <div className="flex-1 grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Tahap (Phase)</label>
                    <input value={sch.phase || ''} onChange={e => handleScheduleChange(idx, 'phase', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Tanggal</label>
                    <input value={sch.dateRange || ''} onChange={e => handleScheduleChange(idx, 'dateRange', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Warna Teks (Tailwind)</label>
                    <input value={sch.colorClass || ''} onChange={e => handleScheduleChange(idx, 'colorClass', e.target.value)} className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
                  </div>
                </div>
                <button type="button" onClick={() => removeSchedule(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 mt-6 pt-6 border-t border-slate-100">QR Code Section</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Label QR</label>
            <input required value={spmb.qrLabel || ''} onChange={e => setSpmb({...spmb, qrLabel: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Sublabel QR</label>
            <input required value={spmb.qrSublabel || ''} onChange={e => setSpmb({...spmb, qrSublabel: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Value/Kode (Bawah QR)</label>
            <input required value={spmb.qrValue || ''} onChange={e => setSpmb({...spmb, qrValue: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 mt-6 pt-6 border-t border-slate-100">Persyaratan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Persyaratan</label>
            <input required value={spmb.requirementsTitle || ''} onChange={e => setSpmb({...spmb, requirementsTitle: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Sub-judul Persyaratan</label>
            <input required value={spmb.requirementsSubtitle || ''} onChange={e => setSpmb({...spmb, requirementsSubtitle: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Daftar Dokumen (Pisahkan dengan baris baru)</label>
          <textarea required rows={5} value={(spmb.documents || []).join('\n')} onChange={e => handleArrayChange('documents', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
        </div>

        <h3 className="text-lg font-bold text-slate-800 mt-6 pt-6 border-t border-slate-100">Status Kelulusan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Label Cek Status</label>
            <input required value={spmb.checkStatusLabel || ''} onChange={e => setSpmb({...spmb, checkStatusLabel: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Teks Notice (contoh: ONLINE)</label>
            <input required value={spmb.checkStatusNotice || ''} onChange={e => setSpmb({...spmb, checkStatusNotice: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none" />
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <button type="submit" disabled={saving} className="bg-[#0057C2] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#003B8E] disabled:opacity-50">
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
