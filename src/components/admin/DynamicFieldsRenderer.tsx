import React from 'react';
import { useCustomFieldDefinitions } from '../../hooks/useCustomFieldDefinitions';
import { Loader2, HelpCircle } from 'lucide-react';

interface DynamicFieldsRendererProps {
  tableName: 'programs' | 'articles';
  value: Record<string, any>;
  onChange: (newValue: Record<string, any>) => void;
}

export function DynamicFieldsRenderer({ tableName, value, onChange }: DynamicFieldsRendererProps) {
  const { definitions, loading, error } = useCustomFieldDefinitions(tableName);

  if (loading) {
    return (
      <div className="py-4 flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Loader2 className="w-4 h-4 animate-spin text-[#0057C2]" />
        Memuat form field tambahan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
        Gagal memuat form metadata: {error}
      </div>
    );
  }

  if (definitions.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100/70 text-center text-xs text-slate-400 font-light flex items-center justify-center gap-2">
        <HelpCircle className="w-4 h-4 text-slate-300" />
        Belum ada custom field tambahan untuk {tableName === 'programs' ? 'Program Keahlian' : 'Artikel'}. Anda bisa menambahkannya di menu Kelola Custom Fields.
      </div>
    );
  }

  const handleFieldChange = (key: string, val: any) => {
    const newValue = { ...value, [key]: val };
    onChange(newValue);
  };

  return (
    <div className="space-y-4 pt-4 border-t border-slate-100">
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-[#0057C2]">Field Tambahan (Metadata)</h4>
        <p className="text-[10px] text-slate-400 font-light mt-0.5">Informasi spesifik penunjang dinamis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {definitions.map((field) => {
          const val = value[field.field_key] !== undefined ? value[field.field_key] : (field.field_type === 'boolean' ? false : '');

          return (
            <div key={field.id} className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                {field.label}
                {field.is_required && <span className="text-rose-500 font-bold">*</span>}
              </label>

              {/* Text Input */}
              {field.field_type === 'text' && (
                <input
                  type="text"
                  required={field.is_required}
                  value={val}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                  placeholder={`Masukkan ${field.label.toLowerCase()}...`}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all placeholder-slate-400 bg-white"
                />
              )}

              {/* Textarea Input */}
              {field.field_type === 'textarea' && (
                <textarea
                  rows={3}
                  required={field.is_required}
                  value={val}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                  placeholder={`Masukkan ${field.label.toLowerCase()}...`}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all placeholder-slate-400 bg-white"
                />
              )}

              {/* Number Input */}
              {field.field_type === 'number' && (
                <input
                  type="number"
                  required={field.is_required}
                  value={val}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white"
                />
              )}

              {/* Boolean Toggle */}
              {field.field_type === 'boolean' && (
                <div className="flex items-center gap-3 py-1">
                  <button
                    type="button"
                    onClick={() => handleFieldChange(field.field_key, !val)}
                    className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      val ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        val ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-xs text-slate-500 font-medium">{val ? 'Aktif / Ya' : 'Nonaktif / Tidak'}</span>
                </div>
              )}

              {/* Select Options */}
              {field.field_type === 'select' && (
                <select
                  required={field.is_required}
                  value={val}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none transition-all bg-white"
                >
                  <option value="">-- Pilih {field.label} --</option>
                  {(Array.isArray(field.options) ? field.options : []).map((opt: string) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default DynamicFieldsRenderer;
