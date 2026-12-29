import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { useCustomFieldDefinitions } from '../../hooks/useCustomFieldDefinitions';
import { 
  Sliders, Plus, Edit2, Trash2, Loader2, Save, X, Check, 
  AlertCircle, HelpCircle, FileText, GraduationCap 
} from 'lucide-react';
import { CustomFieldDefinition } from '../../types';
import { AdminToastContainer, ConfirmModal, useAdminToast } from '../../components/admin/AdminFeedback';

export default function ManageCustomFieldsPage() {
  const [activeTab, setActiveTab] = useState<'programs' | 'articles'>('programs');
  const { definitions, loading, refresh } = useCustomFieldDefinitions(activeTab);

  const [fieldsList, setFieldsList] = useState<CustomFieldDefinition[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentField, setCurrentField] = useState<Partial<CustomFieldDefinition>>({
    table_name: 'programs',
    field_key: '',
    label: '',
    field_type: 'text',
    options: null,
    order_index: 0,
    is_required: false
  });
  
  const [saving, setSaving] = useState(false);
  const [optionsText, setOptionsText] = useState('');
  const [fieldToDelete, setFieldToDelete] = useState<CustomFieldDefinition | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toasts, showToast, removeToast } = useAdminToast();

  useEffect(() => {
    if (definitions) {
      setFieldsList(definitions);
    }
  }, [definitions]);

  // Sync tab with form state table name
  useEffect(() => {
    setCurrentField(prev => ({ ...prev, table_name: activeTab }));
  }, [activeTab]);

  const handleOpenCreate = () => {
    setCurrentField({
      table_name: activeTab,
      field_key: '',
      label: '',
      field_type: 'text',
      options: null,
      order_index: fieldsList.length + 1,
      is_required: false
    });
    setOptionsText('');
    setIsEditing(true);
  };

  const handleOpenEdit = (field: CustomFieldDefinition) => {
    setCurrentField(field);
    setOptionsText(Array.isArray(field.options) ? field.options.join(', ') : '');
    setIsEditing(true);
  };

  const handleDeleteField = (field: CustomFieldDefinition) => {
    setFieldToDelete(field);
  };

  const confirmDeleteField = async () => {
    if (!fieldToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/api/custom-fields/${encodeURIComponent(fieldToDelete.id)}`);
      showToast(`Custom field "${fieldToDelete.label}" berhasil dihapus.`);
      setFieldToDelete(null);
      refresh();
    } catch (err) {
      console.error('Failed to delete field definition:', err);
      showToast('Gagal menghapus field: ' + getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveField = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate key
    const keyPattern = /^[a-z0-9_]+$/;
    if (!currentField.field_key || !keyPattern.test(currentField.field_key)) {
      showToast('Field key hanya boleh berisi huruf kecil, angka, dan underscore (contoh: durasi_magang, penulis_tamu).', 'error');
      return;
    }

    setSaving(true);

    // Process select options
    let parsedOptions: string[] | null = null;
    if (currentField.field_type === 'select' && optionsText.trim()) {
      parsedOptions = optionsText.split(',').map(opt => opt.trim()).filter(opt => opt.length > 0);
    }

    const payload = {
      table_name: currentField.table_name || activeTab,
      field_key: currentField.field_key,
      label: currentField.label || '',
      field_type: currentField.field_type || 'text',
      options: parsedOptions,
      order_index: Number(currentField.order_index) || 0,
      is_required: !!currentField.is_required
    };

    try {
      if (currentField.id) {
        await api.put(`/api/custom-fields/${encodeURIComponent(currentField.id)}`, payload);
      } else {
        await api.post('/api/custom-fields', payload);
      }

      showToast(currentField.id ? 'Definisi custom field diperbarui.' : 'Definisi custom field ditambahkan.');
      setIsEditing(false);
      refresh();
    } catch (err: any) {
      console.error('Failed to save field definition:', err);
      showToast(getErrorMessage(err) || 'Gagal menyimpan definisi field.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Sliders className="w-7 h-7 text-[#0057C2]" />
            Kelola Custom Fields / Metadata
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-light">
            Definisikan informasi dinamis penunjang (seperti Durasi Magang, Lokasi, dll) untuk ditambahkan secara fleksibel pada program dan artikel.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-[#0057C2] text-white px-5 py-2.5 rounded-xl hover:bg-[#003B8E] text-xs font-bold transition-all shadow-sm active:translate-y-0.5"
        >
          <Plus className="w-4 h-4" /> Tambah Definisi Field
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex gap-2 border-b border-slate-100 pb-px">
        <button
          onClick={() => setActiveTab('programs')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold uppercase transition-all ${
            activeTab === 'programs'
              ? 'border-[#0057C2] text-[#0057C2]'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <GraduationCap className="w-4.5 h-4.5" />
          Program Keahlian (Programs)
        </button>
        <button
          onClick={() => setActiveTab('articles')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold uppercase transition-all ${
            activeTab === 'articles'
              ? 'border-[#0057C2] text-[#0057C2]'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <FileText className="w-4.5 h-4.5" />
          Artikel & Pengumuman (Articles)
        </button>
      </div>

      {loading ? (
        <div className="min-h-[250px] flex flex-col justify-center items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#0057C2]" />
          <span className="text-xs text-slate-500 font-medium font-light">Memindai struktur metadata dinamis...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Definitions List (Left Side) */}
          <div className="lg:col-span-2 space-y-4">
            {fieldsList.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 text-slate-400 font-light text-xs">
                <HelpCircle className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                <p className="font-semibold text-slate-600">Belum Ada Custom Field</p>
                <p className="mt-1">Buat definisi field kustom pertama Anda menggunakan tombol di kanan atas untuk menyusun formulir metadata.</p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="p-4 font-bold">Label & Key</th>
                        <th className="p-4 font-bold">Tipe Input</th>
                        <th className="p-4 font-bold text-center">Wajib (Required)</th>
                        <th className="p-4 font-bold text-center">Urutan</th>
                        <th className="p-4 font-bold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {fieldsList.map((field) => (
                        <tr key={field.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="p-4">
                            <span className="font-bold text-slate-800 text-sm block">{field.label}</span>
                            <code className="text-[10px] bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded text-rose-600 font-mono mt-1 inline-block">
                              {field.field_key}
                            </code>
                          </td>
                          <td className="p-4">
                            <span className="bg-[#0057C2]/5 border border-[#0057C2]/15 text-[#0057C2] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                              {field.field_type}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              field.is_required 
                                ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                                : 'bg-slate-50 text-slate-400'
                            }`}>
                              {field.is_required ? 'Wajib' : 'Opsional'}
                            </span>
                          </td>
                          <td className="p-4 text-center font-mono font-medium text-slate-500">
                            {field.order_index}
                          </td>
                          <td className="p-4 text-right space-x-1.5">
                            <button
                              onClick={() => handleOpenEdit(field)}
                              className="p-2 text-[#0057C2] hover:bg-[#0057C2]/10 rounded-xl transition-all"
                              title="Ubah Definisi"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteField(field)}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                              title="Hapus Definisi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Creation/Editing Slideover sidebar form (Right Side) */}
          <div className="lg:col-span-1">
            {isEditing ? (
              <form onSubmit={handleSaveField} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4 animate-scale-up">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-xs font-black text-[#0057C2] uppercase tracking-wider">Formulir Metadata</h2>
                    <h3 className="text-sm font-bold text-slate-800 mt-0.5">
                      {currentField.id ? 'Modifikasi Field' : 'Tambah Field Baru'}
                    </h3>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                  >
                    Batal
                  </button>
                </div>

                <div className="space-y-3.5 text-xs">
                  {/* Table Selection Readonly */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 block uppercase text-[10px]">Untuk Tabel / Entitas</label>
                    <span className="font-bold text-slate-800 capitalize bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl block text-xs">
                      {currentField.table_name === 'programs' ? 'Program Keahlian (programs)' : 'Artikel & Berita (articles)'}
                    </span>
                  </div>

                  {/* Field Key */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Kunci Identifikasi (Field Key) <span className="text-rose-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. durasi_magang"
                      disabled={!!currentField.id}
                      value={currentField.field_key || ''} 
                      onChange={(e) => setCurrentField({ ...currentField, field_key: e.target.value.toLowerCase() })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2] font-mono text-xs placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400"
                    />
                    <p className="text-[9px] text-slate-400 font-light mt-1 leading-relaxed">Unique identifier. Hanya huruf kecil, angka, dan underscore. Tidak dapat diubah setelah dibuat.</p>
                  </div>

                  {/* Field Label */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Label Tampilan (Human Label) <span className="text-rose-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Durasi Magang (Bulan)"
                      value={currentField.label || ''} 
                      onChange={(e) => setCurrentField({ ...currentField, label: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                    />
                  </div>

                  {/* Field Type */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Tipe Data Input</label>
                    <select
                      value={currentField.field_type}
                      onChange={(e) => setCurrentField({ ...currentField, field_type: e.target.value as any })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2] font-bold text-slate-700 cursor-pointer bg-white"
                    >
                      <option value="text">TEXT (Teks Singkat)</option>
                      <option value="textarea">TEXTAREA (Teks Panjang)</option>
                      <option value="number">NUMBER (Angka Numerik)</option>
                      <option value="boolean">BOOLEAN (Aktif / Nonaktif)</option>
                      <option value="select">SELECT (Pilihan Dropdown)</option>
                    </select>
                  </div>

                  {/* Options List (Conditional for select type) */}
                  {currentField.field_type === 'select' && (
                    <div className="space-y-1 animate-fade-in">
                      <label className="font-bold text-slate-700">Opsi Pilihan (Pisahkan dengan Koma)</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 3 Bulan, 6 Bulan, 1 Tahun"
                        value={optionsText} 
                        onChange={(e) => setOptionsText(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                      />
                      <p className="text-[9px] text-slate-400 font-light mt-1">Masukkan pilihan yang dipisahkan dengan tanda koma (e.g. Pilihan A, Pilihan B).</p>
                    </div>
                  )}

                  {/* Order Index & Required Toggle */}
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Urutan Tampilan</label>
                      <input 
                        type="number" 
                        value={currentField.order_index || 0} 
                        onChange={(e) => setCurrentField({ ...currentField, order_index: Number(e.target.value) })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0057C2]"
                      />
                    </div>
                    
                    <div className="flex flex-col justify-end space-y-2 pb-2">
                      <label className="font-bold text-slate-700 block">Wajib Diisi?</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={currentField.is_required || false}
                          onChange={(e) => setCurrentField({ ...currentField, is_required: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                        <span className="ml-2 text-xs font-semibold text-slate-600">
                          {currentField.is_required ? 'Ya' : 'Tidak'}
                        </span>
                      </label>
                    </div>
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-[#0057C2] text-white py-2.5 rounded-xl hover:bg-[#003B8E] text-xs font-bold transition-all shadow-sm active:translate-y-0.5 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Simpan Definisi Field
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="bg-slate-50/60 rounded-3xl p-6 border border-slate-100 text-center text-slate-400 font-light text-xs leading-relaxed py-16">
                <Sliders className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                <p className="font-semibold text-slate-600">Konfigurator Metadata</p>
                <p className="mt-1">Pilih salah satu field di panel kiri untuk mengubah definisinya, atau klik tombol <span className="font-bold text-slate-600">"Tambah Definisi Field"</span> di kanan atas untuk membuat metadata baru.</p>
              </div>
            )}
          </div>

        </div>
      )}

      <ConfirmModal
        open={!!fieldToDelete}
        title="Hapus Definisi Custom Field"
        description={`Apakah Anda yakin ingin menghapus definisi "${fieldToDelete?.label}"? Data yang tersimpan di baris artikel/program tidak akan terhapus, namun tidak akan muncul lagi di formulir.`}
        loading={deleting}
        onCancel={() => setFieldToDelete(null)}
        onConfirm={confirmDeleteField}
      />
    </div>
  );
}
export { ManageCustomFieldsPage };
