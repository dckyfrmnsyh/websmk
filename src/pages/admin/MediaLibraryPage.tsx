import React, { useState, useRef } from 'react';
import { useMediaLibrary } from '../../hooks/useMediaLibrary';
import { motion } from 'motion/react';
import { 
  UploadCloud, Search, Copy, Check, Trash2, Image as ImageIcon, 
  Loader2, AlertCircle, RefreshCw, FileText, ExternalLink, HelpCircle 
} from 'lucide-react';
import { MediaAsset } from '../../types';
import { ConfirmModal } from '../../components/admin/AdminFeedback';

export function MediaLibraryPage() {
  const { mediaList, loading, error, refresh, uploadFile, deleteFile } = useMediaLibrary();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [altText, setAltText] = useState('');
  const [itemToDelete, setItemToDelete] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [localToasts, setLocalToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' }>>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setLocalToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setLocalToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleCopyLink = (item: MediaAsset) => {
    navigator.clipboard.writeText(item.public_url);
    setCopiedId(item.id);
    triggerToast(`Tautan "${item.file_name}" berhasil disalin ke papan klip!`, 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Upload trigger
  const handleUploadProcess = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Reset error
    setUploadError(null);
    setUploading(true);

    const { data, error: uploadErr } = await uploadFile(file, altText);

    setUploading(false);
    if (uploadErr) {
      setUploadError(uploadErr.message || 'Gagal mengupload berkas.');
      triggerToast(uploadErr.message || 'Gagal mengupload berkas.', 'error');
    } else {
      triggerToast(`Berkas "${file.name}" berhasil diunggah!`, 'success');
      setAltText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Drag and Drop Zone Event Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      await handleUploadProcess(e.dataTransfer.files);
    }
  };

  const handleDelete = (item: MediaAsset) => {
    setItemToDelete(item);
  };

  const confirmDeleteMedia = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    const { error: delErr } = await deleteFile(itemToDelete.id, itemToDelete.storage_path);
    setDeleting(false);
    if (delErr) {
      triggerToast(`Gagal menghapus berkas: ${delErr.message || delErr}`, 'error');
    } else {
      triggerToast(`Berkas "${itemToDelete.file_name}" berhasil dihapus dari server.`, 'success');
      setItemToDelete(null);
    }
  };

  // Filter media based on search query
  const filteredMedia = mediaList.filter(item => 
    item.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.alt_text && item.alt_text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-6xl"
    >
      {/* Toast Notifications */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {localToasts.map(t => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-3 animate-slide-in pointer-events-auto bg-white ${
              t.type === 'success' 
                ? 'border-emerald-100 text-emerald-800 bg-emerald-50/90' 
                : 'border-rose-100 text-rose-800 bg-rose-50/90'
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

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Pustaka Media & Aset</h1>
          <p className="text-xs text-slate-500 mt-1">Unggah, kelola, dan dapatkan tautan URL gambar secara real-time dari penyimpanan server</p>
        </div>
        <button 
          onClick={refresh}
          disabled={loading}
          className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-600 flex items-center gap-2 text-sm font-semibold disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Segarkan
        </button>
      </div>

      {/* Upload Zone & Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {/* Left: Drag Drop Area */}
        <div className="md:col-span-8">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-all ${
              isDragging 
                ? 'border-[#0057C2] bg-blue-50/40 scale-[0.99]' 
                : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={(e) => handleUploadProcess(e.target.files)}
              className="hidden" 
              accept="image/png, image/jpeg, image/webp" 
            />
            
            {uploading ? (
              <div className="flex flex-col items-center gap-3 text-slate-600">
                <Loader2 className="w-12 h-12 text-[#1263D6] animate-spin" />
                <span className="text-sm font-bold">Mengunggah berkas ke server...</span>
                <span className="text-xs text-slate-400">Harap tunggu beberapa detik</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500 text-center">
                <div className="p-3 bg-white shadow-sm border border-slate-100 rounded-full text-[#0057C2] mb-1">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <span className="text-sm font-bold text-slate-700">Tarik & Letakkan gambar di sini</span>
                <span className="text-xs text-slate-400">Atau <strong className="text-[#0057C2] font-semibold underline">cari file di komputer Anda</strong></span>
                <span className="text-[10px] text-slate-400 mt-2 font-mono">Ekstensi yang diterima: JPG, PNG, WEBP (Maksimal 2MB)</span>
              </div>
            )}
          </div>
          {uploadError && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 flex items-center gap-2 mt-3">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Right: Upload Alt Text Meta */}
        <div className="md:col-span-4 space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-500" /> Meta Detail Tambahan
            </h3>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Deskripsi Alternatif (Alt Text)</label>
              <input 
                type="text"
                placeholder="Misal: Foto Siswa Berprestasi Olimpiade..."
                value={altText}
                onChange={e => setAltText(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white outline-none focus:border-[#0057C2] transition-colors"
              />
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Alt Text membantu optimasi mesin pencari (SEO) dan aksesibilitas pembaca layar bagi penyandang disabilitas.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Toolbar: Search & Info */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input 
            type="text" 
            placeholder="Cari file berdasarkan nama..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs py-3.5 pl-9 pr-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all font-medium text-slate-800"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Menampilkan <strong className="text-slate-800">{filteredMedia.length}</strong> dari <strong className="text-slate-800">{mediaList.length}</strong> aset berkas
        </div>
      </div>

      {/* Grid Gallery View */}
      {loading && mediaList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-20 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#0057C2]" />
          <span className="text-sm text-slate-500 font-medium font-mono">Mengakses data pustaka media...</span>
        </div>
      ) : filteredMedia.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-500">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700">Pustaka Media Kosong</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Silakan unggah gambar pertamamu menggunakan area upload di atas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMedia.map((item) => {
            const isCopied = copiedId === item.id;
            
            return (
              <motion.div 
                key={item.id}
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:shadow-md"
              >
                {/* Visual Image container with cover scale */}
                <div className="relative aspect-square bg-slate-50 border-b border-slate-50 overflow-hidden shrink-0">
                  <img 
                    src={item.public_url} 
                    alt={item.alt_text || item.file_name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2 bg-black/60 text-white font-mono text-[9px] px-1.5 py-0.5 rounded backdrop-blur-xs">
                    {item.file_size_kb} KB
                  </div>
                </div>

                {/* Meta details */}
                <div className="p-3 flex-1 flex flex-col justify-between gap-3 min-h-[92px]">
                  <div className="space-y-0.5 min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 truncate" title={item.file_name}>
                      {item.file_name}
                    </h4>
                    {item.alt_text ? (
                      <p className="text-[10px] text-emerald-600 font-semibold truncate">
                        alt: "{item.alt_text}"
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">
                        Tidak ada alt text
                      </p>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-1.5 shrink-0 border-t border-slate-50 pt-2">
                    <button
                      onClick={() => handleCopyLink(item)}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all border ${
                        isCopied 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-none' 
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-100'
                      }`}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                      {isCopied ? 'Disalin' : 'Copy URL'}
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-colors"
                      title="Hapus gambar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={!!itemToDelete}
        title="Hapus Berkas Media"
        description={`Apakah Anda yakin ingin menghapus "${itemToDelete?.file_name}" dari Media Library dan penyimpanan server secara permanen?`}
        loading={deleting}
        onCancel={() => setItemToDelete(null)}
        onConfirm={confirmDeleteMedia}
      />
    </motion.div>
  );
}
export default MediaLibraryPage;
