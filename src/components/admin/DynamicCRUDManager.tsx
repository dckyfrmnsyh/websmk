import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { DynamicFieldsRenderer } from './DynamicFieldsRenderer';
import { ImagePickerField } from './ImagePickerField';
import { 
  Plus, Edit2, Trash2, Loader2, X, Check, AlertCircle, 
  ChevronLeft, ChevronRight, Search, Eye 
} from 'lucide-react';

export interface FieldSchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'richtext' | 'number' | 'boolean' | 'select' | 'image_url';
  required?: boolean;
  options?: string[]; // For select type
  placeholder?: string;
  defaultValue?: any;
}

interface DynamicCRUDManagerProps {
  tableName: string;
  schema: FieldSchema[];
  title: string;
  createLabel?: string;
  orderByField?: string;
  orderAscending?: boolean;
  resourceName?: string;
}

export function DynamicCRUDManager({
  tableName,
  schema,
  title,
  createLabel = 'Tambah Data',
  orderByField = 'created_at',
  orderAscending = false,
  resourceName
}: DynamicCRUDManagerProps) {
  const { permissions } = useAuth();
  
  const canCreate = !resourceName || permissions[resourceName]?.create === true;
  const canUpdate = !resourceName || permissions[resourceName]?.update === true;
  const canDelete = !resourceName || permissions[resourceName]?.delete === true;

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [isEditing, setIsEditing] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<any>({});
  const [itemToDelete, setItemToDelete] = useState<any | null>(null);
  
  // Search & Pagination states
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Toast notifications state
  const [activeToasts, setActiveToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' }>>([]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setActiveToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setActiveToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  useEffect(() => {
    fetchData();
  }, [tableName]);

  async function fetchData() {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (orderByField) params.set('orderBy', orderByField);
      params.set('order', orderAscending ? 'asc' : 'desc');

      const resData = await api.get<any[]>(`/api/crud/${encodeURIComponent(tableName)}?${params.toString()}`);
      setData(Array.isArray(resData) ? resData : []);
    } catch (err: any) {
      console.error(`Gagal memuat data dari ${tableName}:`, err);
      const message = getErrorMessage(err);
      setError(message);
      showToast(`Gagal memuat data: ${message}`, 'error');
    } finally {
      setLoading(false);
    }
  }

  // Handle CRUD Save
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    // 1. Validation
    for (const field of schema) {
      if (field.required && (currentRecord[field.key] === undefined || currentRecord[field.key] === '')) {
        showToast(`Kolom "${field.label}" wajib diisi!`, 'error');
        return;
      }
    }

    // 2. Prepare payload (ensure correct types)
    const payload: Record<string, any> = {};
    schema.forEach((field) => {
      let val = currentRecord[field.key];
      if (field.type === 'number') {
        val = val !== undefined && val !== '' ? Number(val) : null;
      } else if (field.type === 'boolean') {
        val = val === true;
      }
      payload[field.key] = val;
    });

    try {
      setLoading(true);

      if (currentRecord.id) {
        await api.put(`/api/crud/${encodeURIComponent(tableName)}/${encodeURIComponent(currentRecord.id)}`, payload);
      } else {
        await api.post(`/api/crud/${encodeURIComponent(tableName)}`, payload);
      }

      showToast(currentRecord.id ? 'Data berhasil diperbarui!' : 'Data baru berhasil ditambahkan!', 'success');
      setIsEditing(false);
      setCurrentRecord({});
      fetchData();
    } catch (err: any) {
      console.error(`Gagal menyimpan data ke ${tableName}:`, err);
      showToast(`Kesalahan saat menyimpan: ${getErrorMessage(err)}`, 'error');
      setLoading(false);
    }
  }

  // Handle Delete Confirmation
  async function handleDelete() {
    if (!itemToDelete) return;

    try {
      setLoading(true);
      await api.delete(`/api/crud/${encodeURIComponent(tableName)}/${encodeURIComponent(itemToDelete.id)}`);

      showToast('Data berhasil dihapus!', 'success');
      setItemToDelete(null);
      fetchData();
    } catch (err: any) {
      console.error(`Gagal menghapus data dari ${tableName}:`, err);
      showToast(`Gagal menghapus data: ${getErrorMessage(err)}`, 'error');
      setLoading(false);
    }
  }

  // Initialize record for creation
  const handleCreateNew = () => {
    const defaultRec: Record<string, any> = {};
    schema.forEach(f => {
      defaultRec[f.key] = f.defaultValue !== undefined ? f.defaultValue : (f.type === 'boolean' ? false : '');
    });
    setCurrentRecord(defaultRec);
    setIsEditing(true);
  };

  const handleEditRecord = (item: any) => {
    setCurrentRecord({ ...item });
    setIsEditing(true);
  };

  // Filter and Paginate data
  const filteredData = data.filter(item => {
    return schema.some(field => {
      const val = item[field.key];
      if (!val) return false;
      return String(val).toLowerCase().includes(searchTerm.toLowerCase());
    });
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  // Set page within boundaries
  const setPageSafe = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const formId = `crud-form-${tableName}`;

  return (
    <div className="space-y-6">
      
      {/* Dynamic Toast Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {activeToasts.map(t => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-3 animate-slide-in pointer-events-auto bg-white ${
              t.type === 'success' 
                ? 'border-emerald-100 text-emerald-800 bg-emerald-50/90 backdrop-blur-md' 
                : 'border-rose-100 text-rose-800 bg-rose-50/90 backdrop-blur-md'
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

      {/* Main Header / Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">{title}</h1>
          <p className="text-xs text-slate-500 mt-1">Mengelola data tabel <span className="font-mono text-[#0057C2] font-semibold">{tableName}</span> secara dinamis</p>
        </div>
        
        {canCreate && (
          <button 
            onClick={handleCreateNew} 
            className="flex items-center gap-2 bg-[#0057C2] text-white px-5 py-2.5 rounded-xl hover:bg-[#003B8E] transition-all font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 text-sm"
          >
            <Plus className="w-4.5 h-4.5" /> {createLabel}
          </button>
        )}
      </div>

      {/* Search Input Filter */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/80 flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400 shrink-0" />
        <input 
          type="text" 
          placeholder={`Cari dari ${data.length} data...`}
          value={searchTerm}
          onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          className="w-full text-sm text-slate-700 placeholder-slate-400 outline-none bg-transparent"
        />
      </div>

      {/* Main Data Presentation */}
      {loading && data.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-20 flex justify-center items-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-[#0057C2]" />
            <span className="text-sm text-slate-500 font-medium">Memuat data dari server...</span>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center text-red-700">
          <AlertCircle className="w-8 h-8 mx-auto text-red-500 mb-2" />
          <h4 className="font-bold">Terjadi Gangguan</h4>
          <p className="text-sm text-red-600/90 mt-1">{error}</p>
          <button onClick={fetchData} className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-semibold">Coba Lagi</button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {schema.slice(0, 4).map((col, idx) => (
                    <th key={col.key || idx} className="p-4.5 font-bold">
                      {col.label}
                    </th>
                  ))}
                  {(canUpdate || canDelete) && <th className="p-4.5 font-bold text-right w-36">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {paginatedData.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-50/60 transition-colors">
                    {schema.slice(0, 4).map((col, colIdx) => {
                      const val = item[col.key];
                      return (
                        <td key={col.key || colIdx} className="p-4.5 max-w-sm truncate">
                          {col.type === 'boolean' ? (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              val ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-500 border border-slate-100'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${val ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                              {val ? 'Aktif' : 'Nonaktif'}
                            </span>
                          ) : col.type === 'image_url' && val ? (
                            <div className="flex items-center gap-3">
                              <img src={val} alt="Preview" className="w-9 h-9 object-cover rounded-lg bg-slate-100 border border-slate-200" referrerPolicy="no-referrer" />
                              <span className="text-xs font-mono text-slate-400 truncate max-w-[120px]">{val}</span>
                            </div>
                          ) : (
                            <span className={col.type === 'textarea' || col.type === 'richtext' ? 'text-slate-500/90 font-light' : 'font-medium text-slate-900'}>
                              {val !== null && val !== undefined ? String(val) : '-'}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    
                    {/* Standard Row Action Buttons */}
                    {(canUpdate || canDelete) && (
                      <td className="p-4.5 text-right space-x-1.5 shrink-0">
                        {canUpdate && (
                          <button 
                            onClick={() => handleEditRecord(item)} 
                            className="p-2 text-[#0057C2] hover:bg-[#0057C2]/10 rounded-xl transition-all"
                            title="Edit Data"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            onClick={() => setItemToDelete(item)} 
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}

                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={Math.min(schema.length, 4) + 1} className="p-12 text-center text-slate-400/80 font-light">
                      Tidak ditemukan data yang cocok dengan pencarian Anda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Simple Pagination Footer */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
              <span className="text-xs text-slate-500 font-medium">
                Menampilkan <span className="font-semibold">{startIndex + 1}</span> - <span className="font-semibold">{Math.min(startIndex + itemsPerPage, filteredData.length)}</span> dari <span className="font-semibold">{filteredData.length}</span> data
              </span>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => setPageSafe(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }).map((_, pageIdx) => {
                    const pageNum = pageIdx + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPageSafe(pageNum)}
                        className={`w-7.5 h-7.5 text-xs font-semibold rounded-lg transition-all ${
                          currentPage === pageNum 
                            ? 'bg-[#0057C2] text-white border border-[#0057C2]' 
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button 
                  onClick={() => setPageSafe(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Edit/Create Slide-over Modal Form */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-100 animate-slide-left overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{currentRecord.id ? `Ubah ${title}` : `Tambah ${title}`}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Lengkapi isian formulir di bawah ini</p>
              </div>
              <button 
                onClick={() => setIsEditing(false)} 
                className="p-1.5 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Form Fields */}
            <form id={formId} onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              {schema.map(field => {
                const val = currentRecord[field.key] ?? '';
                
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-rose-500 font-bold">*</span>}
                    </label>

                    {/* RENDERING PER TYPE */}
                    {field.type === 'text' && (
                      <input 
                        type="text" 
                        required={field.required}
                        placeholder={field.placeholder || `Masukkan ${field.label}...`}
                        value={val}
                        onChange={e => setCurrentRecord({ ...currentRecord, [field.key]: e.target.value })}
                        className="w-full text-sm p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all placeholder-slate-400"
                      />
                    )}

                    {field.type === 'number' && (
                      <input 
                        type="number" 
                        required={field.required}
                        placeholder={field.placeholder || `0`}
                        value={val}
                        onChange={e => setCurrentRecord({ ...currentRecord, [field.key]: e.target.value })}
                        className="w-full text-sm p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all placeholder-slate-400"
                      />
                    )}

                    {(field.type === 'textarea' || field.type === 'richtext') && (
                      <div className="relative">
                        <textarea 
                          rows={6}
                          required={field.required}
                          placeholder={field.placeholder || `Masukkan ${field.label}...`}
                          value={val}
                          onChange={e => setCurrentRecord({ ...currentRecord, [field.key]: e.target.value })}
                          className="w-full text-sm p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all placeholder-slate-400 font-light leading-relaxed"
                        />
                        {field.type === 'richtext' && (
                          <div className="absolute right-3 bottom-3 text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">
                            Mendukung Teks Bebas / HTML / Markdown
                          </div>
                        )}
                      </div>
                    )}

                    {field.type === 'select' && (
                      <select 
                        required={field.required}
                        value={val}
                        onChange={e => setCurrentRecord({ ...currentRecord, [field.key]: e.target.value })}
                        className="w-full text-sm p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white"
                      >
                        <option value="">-- Pilih {field.label} --</option>
                        {field.options?.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {field.type === 'image_url' && (
                      <ImagePickerField
                        label={field.label}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={val}
                        onChange={url => setCurrentRecord({ ...currentRecord, [field.key]: url })}
                      />
                    )}

                    {field.type === 'boolean' && (
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setCurrentRecord({ ...currentRecord, [field.key]: !val })}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            val ? 'bg-emerald-500' : 'bg-slate-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              val ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <span className="text-sm text-slate-600 font-medium">{val ? 'Aktif / Aktifkan' : 'Nonaktif / Matikan'}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {['programs', 'articles'].includes(tableName) && (
                <DynamicFieldsRenderer
                  tableName={tableName as 'programs' | 'articles'}
                  value={currentRecord.custom_fields || {}}
                  onChange={(newFields) => setCurrentRecord({ ...currentRecord, custom_fields: newFields })}
                />
              )}
            </form>

            {/* Modal Actions Footer */}
            <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/40">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-5 py-2.5 text-sm text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 font-semibold transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                form={formId}
                disabled={loading}
                className="px-5 py-2.5 text-sm text-white bg-[#1263D6] rounded-xl hover:bg-[#0e52b3] font-bold transition-all flex items-center gap-2 shadow-sm disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Perubahan
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-100 animate-scale-up">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">Konfirmasi Penghapusan</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Apakah Anda yakin ingin menghapus baris data ini? Seluruh data yang berkaitan akan terhapus secara permanen dari server. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => setItemToDelete(null)}
                className="px-4.5 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
              >
                Batal
              </button>
              <button 
                onClick={handleDelete}
                disabled={loading}
                className="px-4.5 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all flex items-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default DynamicCRUDManager;
