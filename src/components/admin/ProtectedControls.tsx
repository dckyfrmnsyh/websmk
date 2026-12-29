import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';

interface ProtectedActionProps {
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete';
  children: React.ReactNode;
}

export function ProtectedAction({ resource, action, children }: ProtectedActionProps) {
  const { permissions, loading } = useAuth();

  if (loading) return null;

  // If permissions aren't loaded or user doesn't have permission, do not render
  const isAllowed = permissions[resource]?.[action] === true;

  if (!isAllowed) {
    return null;
  }

  return <>{children}</>;
}

interface ProtectedRouteProps {
  resource: string;
  action?: 'create' | 'read' | 'update' | 'delete';
  children: React.ReactNode;
}

export function ProtectedRoute({ resource, action = 'read', children }: ProtectedRouteProps) {
  const { permissions, loading, role } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col justify-center items-center gap-3">
        <div className="w-8 h-8 border-4 border-[#1263D6] border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Memverifikasi hak akses...</span>
      </div>
    );
  }

  const isAllowed = permissions[resource]?.[action] === true;

  if (!isAllowed) {
    return (
      <div className="bg-white rounded-3xl p-10 shadow-lg border border-slate-100 text-center max-w-lg mx-auto my-12 animate-scale-up">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Akses Terbatas</h2>
        <p className="text-slate-500 text-sm font-light mt-3 leading-relaxed">
          Maaf, akun Anda dengan role <span className="font-mono text-rose-600 font-semibold uppercase bg-rose-50 px-2 py-0.5 rounded">{role || 'Tamu'}</span> tidak memiliki izin untuk mengakses modul <span className="font-semibold text-slate-800">"{resource}"</span>.
        </p>
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
          <div className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-400 uppercase">
            <Lock className="w-3.5 h-3.5" /> Hubungi Super Admin
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
