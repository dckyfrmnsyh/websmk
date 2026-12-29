import React from 'react';
import { Plus, Edit2, Trash2, Loader2, X } from 'lucide-react';

export interface CrudColumn<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface CrudTableProps<T> {
  title: string;
  data: T[];
  columns: CrudColumn<T>[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onCreate?: () => void;
  createLabel?: string;
  keyExtractor?: (item: T) => string;
}

export function CrudTable<T>({
  title,
  data,
  columns,
  loading = false,
  onEdit,
  onDelete,
  onCreate,
  createLabel = 'Tambah Data',
  keyExtractor = (item: any) => item.id
}: CrudTableProps<T>) {
  const [itemToDelete, setItemToDelete] = React.useState<T | null>(null);

  const confirmDelete = () => {
    if (itemToDelete && onDelete) {
      onDelete(itemToDelete);
    }
    setItemToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071D36]">{title}</h1>
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1263D6] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0e52b3] shrink-0"
          >
            <Plus className="w-4 h-4" /> {createLabel}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#1263D6]" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {columns.map((col, idx) => (
                    <th
                      key={col.key || idx}
                      className={`px-5 py-3.5 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                      style={{ width: col.width }}
                    >
                      {col.label}
                    </th>
                  ))}
                  {(onEdit || onDelete) && (
                    <th className="px-5 py-3.5 text-right w-28 whitespace-nowrap">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {data.map((item, idx) => (
                  <tr key={keyExtractor(item) || idx} className="hover:bg-slate-50/70 transition-colors">
                    {columns.map((col, colIdx) => (
                      <td
                        key={col.key || colIdx}
                        className={`px-5 py-4 align-middle ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                      >
                        {col.render ? col.render(item) : (item as any)[col.key]}
                      </td>
                    ))}
                    {(onEdit || onDelete) && (
                      <td className="px-5 py-4 text-right align-middle whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              className="p-2 text-[#1263D6] hover:bg-[#EAF3FF] rounded-lg transition-colors"
                              title="Edit"
                              aria-label="Edit data"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => setItemToDelete(item)}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Hapus"
                              aria-label="Hapus data"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={columns.length + (onEdit || onDelete ? 1 : 0)} className="p-10 text-center text-slate-500">
                      Belum ada data.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {itemToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-sm p-6 animate-scale-up">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">Konfirmasi Hapus</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 text-sm text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-sm text-white bg-rose-600 rounded-xl hover:bg-rose-700 transition-colors font-bold"
              >
                Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function FormCard({
  title,
  onCancel,
  children,
  onSubmit,
  saving = false,
}: {
  title: string;
  onCancel: () => void;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  saving?: boolean;
}) {
  return (
    <div className="bg-white p-5 sm:p-7 rounded-2xl shadow-xs border border-slate-200/80 max-w-4xl">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
        <h2 className="text-xl font-extrabold text-[#071D36]">{title}</h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          aria-label="Tutup formulir"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        {children}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-5 border-t border-slate-100 mt-6">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="px-5 py-2.5 text-sm text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors font-semibold disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm text-white bg-[#1263D6] rounded-xl hover:bg-[#0e52b3] transition-colors font-bold disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  );
}
