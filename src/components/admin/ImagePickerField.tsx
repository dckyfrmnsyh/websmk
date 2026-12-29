import React, { useState } from 'react';
import { useMediaLibrary } from '../../hooks/useMediaLibrary';
import { 
  Image as ImageIcon, Loader2, Search, UploadCloud, X, Check, 
  Plus, ExternalLink, RefreshCw, AlertCircle 
} from 'lucide-react';
import { motion } from 'motion/react';

interface ImagePickerFieldProps {
  value: string;
  onChange: (url: string) => void;
  label: string;
  placeholder?: string;
  required?: boolean;
}

export function ImagePickerField({
  value,
  onChange,
  label,
  placeholder = 'Masukkan URL gambar atau pilih dari Media Library...',
  required = false
}: ImagePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);

  const { mediaList, loading, refresh, uploadFile } = useMediaLibrary();

  React.useEffect(() => {
    setPreviewBroken(false);
  }, [value]);

  const handleSelectMedia = (url: string) => {
    onChange(url);
    setIsOpen(false);
  };

  const handleUploadNew = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    setUploadError(null);
    setUploading(true);

    const { data, error } = await uploadFile(file, `Upload langsung via ${label}`);

    setUploading(false);
    if (error) {
      setUploadError(error.message || 'Gagal mengupload gambar.');
    } else if (data) {
      // Automatically select newly uploaded file
      onChange(data.public_url);
      setIsOpen(false);
    }
  };

  const filteredMedia = mediaList.filter(item =>
    item.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.alt_text && item.alt_text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-1.5 w-full">
      <label className="block text-sm font-semibold text-slate-700">{label}</label>
      
      {/* Visual Input + Trigger Section */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Thumbnail Preview box */}
        {value ? (
          <div className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 relative group shrink-0 shadow-xs flex items-center justify-center">
            {previewBroken ? (
              <div className="flex flex-col items-center justify-center text-rose-400">
                <AlertCircle className="w-5 h-5" />
                <span className="text-[8px] font-bold mt-0.5">Gagal</span>
              </div>
            ) : (
              <img
                src={value}
                alt="Pratinjau Aset"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                referrerPolicy="no-referrer"
                onError={() => setPreviewBroken(true)}
              />
            )}
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white"
              aria-label="Hapus gambar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 shrink-0">
            <ImageIcon className="w-6 h-6" />
          </div>
        )}

        {/* Input box */}
        <div className="flex-1 flex flex-col sm:flex-row gap-2 min-w-0">
          <input
            type="text"
            placeholder={placeholder}
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 min-w-0 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1263D6]/20 focus:border-[#1263D6] outline-none text-xs transition-all font-mono text-slate-800"
          />
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="px-3.5 py-2.5 bg-slate-50 hover:bg-[#EAF3FF] border border-slate-200 text-slate-700 hover:text-[#1263D6] transition-colors rounded-xl text-xs font-bold shrink-0 flex items-center justify-center gap-1.5"
          >
            <ImageIcon className="w-4 h-4" />
            Pilih Media
          </button>
        </div>
      </div>

      {/* Media Picker MODAL Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[85vh]"
          >
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="font-bold text-slate-900 text-sm md:text-base">Pilih Gambar dari Media Library</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Klik salah satu gambar untuk memilih secara instan</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 transition-colors text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Toolbar: Search & Direct Upload */}
            <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-white">
              {/* Search Bar */}
              <div className="relative w-full md:max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input 
                  type="text" 
                  placeholder="Cari file gambar..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-[#0057C2]"
                />
              </div>

              {/* Direct Upload Inside Picker Modal */}
              <div className="w-full md:w-auto flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={refresh}
                  className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition-colors shrink-0"
                  title="Segarkan data"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <label className="bg-[#0057C2] hover:bg-[#003B8E] text-white px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-2 shadow-sm shrink-0">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                  <span>Unggah Baru</span>
                  <input 
                    type="file" 
                    onChange={handleUploadNew}
                    className="hidden" 
                    accept="image/png, image/jpeg, image/webp" 
                  />
                </label>
              </div>
            </div>

            {/* Error alerts */}
            {uploadError && (
              <div className="mx-4 mt-3 p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Modal Body: Scrollable Grid */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              {loading && mediaList.length === 0 ? (
                <div className="p-20 flex flex-col items-center gap-3 text-slate-500">
                  <Loader2 className="w-8 h-8 animate-spin text-[#0057C2]" />
                  <span className="text-xs font-mono">Mengunggah ke server...</span>
                </div>
              ) : filteredMedia.length === 0 ? (
                <div className="p-16 text-center text-slate-500">
                  <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <span className="text-xs font-bold block text-slate-700">Gambar tidak ditemukan</span>
                  <span className="text-[11px] text-slate-400">Silakan cari kata kunci lain atau unggah gambar baru.</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {filteredMedia.map((item) => {
                    const isSelected = value === item.public_url;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectMedia(item.public_url)}
                        className={`aspect-square bg-white rounded-xl border overflow-hidden cursor-pointer relative group transition-all duration-200 hover:-translate-y-1 shadow-xs ${
                          isSelected 
                            ? 'border-4 border-[#0057C2] ring-2 ring-[#0057C2]/20' 
                            : 'border-slate-100 hover:border-blue-300 hover:shadow-md'
                        }`}
                      >
                        <img 
                          src={item.public_url} 
                          alt={item.alt_text || item.file_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Overlay hover title */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-[10px] font-bold truncate">{item.file_name}</p>
                          <p className="text-[9px] text-slate-300 font-mono">{item.file_size_kb} KB</p>
                        </div>

                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 bg-[#0057C2] text-white p-1 rounded-full shadow-md">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-medium">Format didukung: JPG, PNG, WEBP (Maksimal 2MB)</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 bg-white transition-colors text-slate-700 rounded-lg font-bold"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
export default ImagePickerField;
