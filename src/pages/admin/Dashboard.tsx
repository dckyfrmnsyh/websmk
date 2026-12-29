import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  LayoutDashboard,
  Send,
  ArrowRight,
  Image,
  ClipboardList,
  Layers,
  Settings,
  FolderOpen,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';

const QUICK_LINKS = [
  {
    to: '/admin/articles',
    title: 'Artikel & Berita',
    desc: 'Tulis, jadwalkan, atau terbitkan berita sekolah.',
    icon: FileText,
    tone: 'bg-[#EAF3FF] text-[#1263D6]',
  },
  {
    to: '/admin/programs',
    title: 'Program Keahlian',
    desc: 'Perbarui deskripsi, prospek, dan foto jurusan.',
    icon: LayoutDashboard,
    tone: 'bg-[#FFF4E7] text-[#F78C2B]',
  },
  {
    to: '/admin/spmb',
    title: 'Kelola SPMB',
    desc: 'Atur jadwal, syarat dokumen, dan tautan daftar.',
    icon: ClipboardList,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    to: '/admin/hero',
    title: 'Hero Banner',
    desc: 'Ubah judul utama, gambar latar, dan badge hero.',
    icon: Image,
    tone: 'bg-indigo-50 text-indigo-600',
  },
  {
    to: '/admin/media',
    title: 'Media Library',
    desc: 'Unggah dan kelola gambar dari server lokal.',
    icon: FolderOpen,
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    to: '/admin/page-builder',
    title: 'Page Builder',
    desc: 'Urutkan atau sembunyikan section halaman depan.',
    icon: Layers,
    tone: 'bg-sky-50 text-sky-600',
  },
];

export function Dashboard() {
  const [stats, setStats] = useState({
    articles: 0,
    programs: 0,
    subscribers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get<{ articles: number; programs: number; subscribers: number }>(
          '/api/dashboard/stats'
        );
        if (!cancelled && data) {
          setStats({
            articles: data.articles || 0,
            programs: data.programs || 0,
            subscribers: data.subscribers || 0,
          });
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(getErrorMessage(err) || 'Gagal memuat ringkasan dashboard.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchStats();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#071D36] px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#1263D6]/30 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FFC94A]">
              Panel Administrasi CMS
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Ringkasan aktivitas dan pintasan pengelolaan portal SMK Negeri 1 Tana Tidung.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <ExternalLink className="h-4 w-4" />
              Lihat Web Publik
            </a>
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F78C2B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E97C19]"
            >
              <Settings className="h-4 w-4" />
              Pengaturan Web
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#1263D6]">
              <FileText className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Total Artikel</p>
              <p className="mt-0.5 text-3xl font-extrabold text-[#071D36]">
                {loading ? '—' : stats.articles}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4E7] text-[#F78C2B]">
              <LayoutDashboard className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Program Keahlian</p>
              <p className="mt-0.5 text-3xl font-extrabold text-[#071D36]">
                {loading ? '—' : stats.programs}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Send className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Newsletter Subscribers</p>
              <p className="mt-0.5 text-3xl font-extrabold text-[#071D36]">
                {loading ? '—' : stats.subscribers}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Pintasan Pengelolaan
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#1263D6]/30 hover:shadow-md"
              >
                <div>
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-extrabold text-[#071D36]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1263D6]">
                  Buka modul
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
