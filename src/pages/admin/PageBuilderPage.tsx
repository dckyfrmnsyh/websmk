import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { usePageSections } from '../../hooks/usePageSections';
import { PageSection } from '../../types';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';
import { 
  Layers, GripVertical, Eye, EyeOff, Settings2, Save, 
  RotateCcw, Loader2, Check, AlertCircle, HelpCircle, Code 
} from 'lucide-react';

export default function PageBuilderPage() {
  const { sections: initialSections, loading, refresh } = usePageSections({ publicOnly: false });
  const [sections, setSections] = useState<PageSection[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [updating, setUpdating] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const { toasts, showToast, removeToast } = useAdminToast();
  
  // Config editing states
  const [editingSection, setEditingSection] = useState<PageSection | null>(null);
  const [tempConfig, setTempConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    if (initialSections) {
      // Ensure sorted by order_index
      const sorted = [...initialSections].sort((a, b) => a.order_index - b.order_index);
      setSections(sorted);
    }
  }, [initialSections]);

  // Drag & Drop
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // To make drag styling look nicer, we can set drag ghost effect
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const list = [...sections];
    const draggedItem = list[draggedIndex];
    list.splice(draggedIndex, 1);
    list.splice(index, 0, draggedItem);
    
    setDraggedIndex(index);
    setSections(list);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Toggle visibility
  const toggleVisibility = (idx: number) => {
    const list = [...sections];
    list[idx] = { ...list[idx], is_visible: !list[idx].is_visible };
    setSections(list);
  };

  // Simpan urutan & visibilitas section ke API
  const saveLayoutChanges = async () => {
    setSaveStatus('saving');
    try {
      await api.put('/api/page-sections/layout', {
        sections: sections.map((sec, index) => ({
          id: sec.id,
          order_index: index + 1,
          is_visible: sec.is_visible,
        })),
      });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
      refresh();
    } catch (err) {
      console.error('Failed to save page sections layout:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 5000);
    }
  };

  // Edit config
  const startEditingConfig = (section: PageSection) => {
    setEditingSection(section);
    setTempConfig({ ...section.config });
  };

  const saveConfigChanges = async () => {
    if (!editingSection) return;
    setUpdating(true);

    try {
      await api.put(`/api/page-sections/${encodeURIComponent(editingSection.id)}`, { config: tempConfig });

      const list = sections.map((s) => (s.id === editingSection.id ? { ...s, config: tempConfig } : s));
      setSections(list);
      setEditingSection(null);

      // Show short feedback success
      setSaveStatus('success');
      showToast('Konfigurasi section berhasil disimpan.');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err) {
      console.error('Failed to save section configuration:', err);
      showToast('Gagal menyimpan konfigurasi: ' + getErrorMessage(err), 'error');
    } finally {
      setUpdating(false);
    }
  };

  const getSectionLabel = (type: string) => {
    switch(type) {
      case 'hero': return 'Hero Section (Utama Banner)';
      case 'profile': return 'Profil & Sambutan Kepala Sekolah';
      case 'programs': return 'Daftar Program Keahlian (Kategori)';
      case 'spmb': return 'Pendaftaran Peserta Didik Baru (PPDB)';
      case 'news': return 'Berita Terkini & Artikel Terbaru';
      case 'faq': return 'Tanya Jawab (FAQ) Sekolah';
      case 'newsletter': return 'Langganan Buletin Informasi';
      case 'custom_html': return 'Kustom HTML/Informasi Bebas';
      default: return type.toUpperCase();
    }
  };

  return (
    <div className="space-y-6">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Layers className="w-7 h-7 text-[#0057C2]" />
            Page Builder / Urutan Section
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-light">
            Atur tata letak, urutan, dan parameter konten halaman depan (landing page) SMK Negeri 1 Tana Tidung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mr-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0057C2]" /> Menyimpan...
            </span>
          )}
          {saveStatus === 'success' && (
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1 mr-2">
              <Check className="w-4 h-4 bg-emerald-50 p-0.5 rounded-full" /> Tata Letak Tersimpan!
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="text-xs text-rose-600 font-bold flex items-center gap-1 mr-2">
              <AlertCircle className="w-4 h-4" /> Gagal Menyimpan!
            </span>
          )}

          <button
            onClick={saveLayoutChanges}
            disabled={saveStatus === 'saving'}
            className="flex items-center gap-2 bg-[#0057C2] text-white px-5 py-2.5 rounded-xl hover:bg-[#003B8E] disabled:opacity-50 text-xs font-bold transition-all shadow-sm active:translate-y-0.5"
          >
            <Save className="w-4 h-4" /> Simpan Perubahan Layout
          </button>
        </div>
      </div>

      {loading ? (
        <div className="min-h-[300px] flex flex-col justify-center items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#0057C2]" />
          <span className="text-xs text-slate-500 font-medium">Memuat tata letak halaman depan...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Section List Drag & Drop (Left Panel) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 text-slate-500 text-xs font-light flex items-start gap-3 mb-2">
              <HelpCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-slate-700">Petunjuk Penggunaan:</p>
                <p className="mt-0.5">Tarik dan letakkan <span className="font-bold">gagang drag (::)</span> untuk mengurutkan ulang section di landing page sekolah. Matikan saklar mata untuk menyembunyikan section sementara waktu.</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {sections.map((section, idx) => (
                <div
                  key={section.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`bg-white rounded-2xl p-4 border transition-all flex items-center justify-between gap-4 ${
                    draggedIndex === idx 
                      ? 'border-[#0057C2] shadow-md scale-[1.01] bg-slate-50/50' 
                      : 'border-slate-100/90 shadow-sm hover:border-slate-200'
                  } ${!section.is_visible ? 'opacity-65' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-600 transition-colors">
                      <GripVertical className="w-4.5 h-4.5" />
                    </div>
                    
                    <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-slate-100">
                      {idx + 1}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-800 tracking-tight truncate">
                        {getSectionLabel(section.section_type)}
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono font-light mt-0.5">
                        Tipe: <span className="bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[9px] font-semibold text-slate-500 uppercase">{section.section_type}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Toggle Visibility */}
                    <button
                      onClick={() => toggleVisibility(idx)}
                      className={`p-2 rounded-xl transition-all ${
                        section.is_visible 
                          ? 'text-[#0057C2] hover:bg-[#0057C2]/10' 
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title={section.is_visible ? "Sembunyikan dari Publik" : "Tampilkan ke Publik"}
                    >
                      {section.is_visible ? <Eye className="w-4.5 h-4.5" /> : <EyeOff className="w-4.5 h-4.5" />}
                    </button>

                    {/* Edit Configuration Parameters */}
                    <button
                      onClick={() => startEditingConfig(section)}
                      className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all flex items-center gap-1.5 text-[10px] font-bold uppercase"
                      title="Ubah Konfigurasi"
                    >
                      <Settings2 className="w-4.5 h-4.5 text-slate-400" />
                      <span className="hidden sm:inline">Kelola</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Config Editor (Right Panel) */}
          <div className="lg:col-span-1">
            {editingSection ? (
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4 animate-scale-up sticky top-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-xs font-black text-[#0057C2] uppercase tracking-wider">Konfigurasi Section</h2>
                    <h3 className="text-sm font-bold text-slate-800 truncate mt-0.5 max-w-[200px]">
                      {getSectionLabel(editingSection.section_type)}
                    </h3>
                  </div>
                  <button 
                    onClick={() => setEditingSection(null)}
                    className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                  >
                    Tutup
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  {/* HERO CONFIG */}
                  {editingSection.section_type === 'hero' && (
                    <>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Judul Utama (Title)</label>
                        <input 
                          type="text" 
                          value={tempConfig.title || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, title: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Sub-judul (Subtitle)</label>
                        <textarea 
                          rows={2}
                          value={tempConfig.subtitle || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, subtitle: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">URL Gambar Latar Belakang (Background URL)</label>
                        <input 
                          type="text" 
                          value={tempConfig.background_url || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, background_url: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2] font-mono text-[10px]"
                        />
                      </div>
                    </>
                  )}

                  {/* PROFILE CONFIG */}
                  {editingSection.section_type === 'profile' && (
                    <>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Judul Panel Sambutan (Title)</label>
                        <input 
                          type="text" 
                          value={tempConfig.title || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, title: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Teks Badge Sambutan (Badge Text)</label>
                        <input 
                          type="text" 
                          value={tempConfig.badge_text || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, badge_text: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                    </>
                  )}

                  {/* SPMB CONFIG */}
                  {editingSection.section_type === 'spmb' && (
                    <>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Tahun Akademik (Year)</label>
                        <input 
                          type="text" 
                          value={tempConfig.year || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, year: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Teks Badge SPMB (Badge Text)</label>
                        <input 
                          type="text" 
                          value={tempConfig.badge_text || ''} 
                          onChange={(e) => setTempConfig({ ...tempConfig, badge_text: e.target.value })}
                          className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                        />
                      </div>
                    </>
                  )}

                  {/* CUSTOM HTML CONFIG */}
                  {editingSection.section_type === 'custom_html' && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 flex items-center gap-1">
                        <Code className="w-4 h-4 text-slate-400" /> Kustom HTML/Teks Konten
                      </label>
                      <textarea 
                        rows={8}
                        value={tempConfig.html || ''} 
                        onChange={(e) => setTempConfig({ ...tempConfig, html: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2] font-mono text-[10px]"
                        placeholder="<div>Masukkan elemen HTML kustom Anda di sini...</div>"
                      />
                    </div>
                  )}

                  {/* DYNAMIC SECTIONS HELP TEXT (news, programs, faq, newsletter) */}
                  {['news', 'programs', 'faq', 'newsletter'].includes(editingSection.section_type) && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 font-light text-xs leading-relaxed space-y-2">
                      <HelpCircle className="w-5 h-5 text-slate-400" />
                      <p className="font-semibold text-slate-700">Dinamis & Terotomatisasi</p>
                      <p>
                        Section ini memuat data secara dinamis dari database modul terkait (modul {editingSection.section_type === 'news' ? 'Artikel' : editingSection.section_type === 'programs' ? 'Program Keahlian' : 'FAQ'}). 
                      </p>
                      <p>Tidak diperlukan konfigurasi parameter tambahan. Cukup kelola konten di menu CRUD utama.</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={saveConfigChanges}
                  disabled={updating}
                  className="w-full flex items-center justify-center gap-2 bg-[#0057C2] text-white py-2.5 rounded-xl hover:bg-[#003B8E] text-xs font-bold transition-all shadow-sm active:translate-y-0.5"
                >
                  {updating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Simpan Konfigurasi Section
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-slate-50/60 rounded-2xl p-6 border border-slate-100 text-center text-slate-400 font-light text-xs leading-relaxed py-16 sticky top-4">
                <Settings2 className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                <p className="font-semibold text-slate-600">Konfigurator Konten</p>
                <p className="mt-1">Pilih salah satu section di panel kiri dengan mengeklik tombol <span className="font-bold text-slate-600">"Kelola"</span> untuk mulai menyesuaikan parameter kontennya.</p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
export { PageBuilderPage };
