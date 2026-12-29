import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Login } from './Login';
import { Dashboard } from './Dashboard';
import { ManageArticles } from './ManageArticles';
import { ManagePrograms } from './ManagePrograms';
import { ManageFAQs } from './ManageFAQs';
import { ManageHero } from './ManageHero';
import { ManageProfile } from './ManageProfile';
import { ManageSpmb } from './ManageSpmb';
import { ManageNews } from './ManageNews';
import { ManageContact } from './ManageContact';
import { SiteSettingsPage } from './SiteSettingsPage';
import { ManageMenuPage } from './ManageMenuPage';
import { MediaLibraryPage } from './MediaLibraryPage';

// Advanced features imports
import { PageBuilderPage } from './PageBuilderPage';
import { ManageCustomFieldsPage } from './ManageCustomFieldsPage';
import { ManagePermissionsPage } from './ManagePermissionsPage';
import { ProtectedRoute } from '../../components/admin/ProtectedControls';

import {
  ClipboardList, Mail, Phone, Settings, Menu, FolderOpen,
  LayoutDashboard, LogOut, Loader2, Home, FileText, Layout,
  HelpCircle, Image, School, Layers, Sliders, ShieldCheck, X
} from 'lucide-react';

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { session, loading, permissions, role, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md ring-1 ring-slate-200/80">
            <img src="/logos/logo-smkn1.png" alt="Logo SMKN 1" className="h-full w-full object-contain" />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#1263D6]" />
            Memuat Konfigurasi Admin...
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await signOut();
  };

  const menuItems = [
    { path: '/admin', icon: <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />, label: 'Dashboard' },
    { path: '/admin/page-builder', icon: <Layers className="w-4.5 h-4.5 shrink-0" />, label: 'Page Builder', resource: 'page_sections' },
    { path: '/admin/menu', icon: <Menu className="w-4.5 h-4.5 shrink-0" />, label: 'Menu Navigasi', resource: 'menu_items' },
    { path: '/admin/media', icon: <FolderOpen className="w-4.5 h-4.5 shrink-0" />, label: 'Media Library', resource: 'articles' },
    { path: '/admin/articles', icon: <FileText className="w-4.5 h-4.5 shrink-0" />, label: 'Artikel & Berita', resource: 'articles' },
    { path: '/admin/programs', icon: <Layout className="w-4.5 h-4.5 shrink-0" />, label: 'Program Keahlian', resource: 'programs' },
    { path: '/admin/custom-fields', icon: <Sliders className="w-4.5 h-4.5 shrink-0" />, label: 'Custom Fields', resource: 'custom_fields' },
    { path: '/admin/faqs', icon: <HelpCircle className="w-4.5 h-4.5 shrink-0" />, label: 'Kelola FAQ', resource: 'articles' },
    { path: '/admin/hero', icon: <Image className="w-4.5 h-4.5 shrink-0" />, label: 'Hero Banner', resource: 'site_settings' },
    { path: '/admin/profile', icon: <School className="w-4.5 h-4.5 shrink-0" />, label: 'Profil Sekolah', resource: 'site_settings' },
    { path: '/admin/spmb', icon: <ClipboardList className="w-4.5 h-4.5 shrink-0" />, label: 'Kelola SPMB', resource: 'programs' },
    { path: '/admin/news-meta', icon: <Mail className="w-4.5 h-4.5 shrink-0" />, label: 'Meta Berita', resource: 'articles' },
    { path: '/admin/contact', icon: <Phone className="w-4.5 h-4.5 shrink-0" />, label: 'Kontak', resource: 'site_settings' },
    { path: '/admin/settings', icon: <Settings className="w-4.5 h-4.5 shrink-0" />, label: 'Pengaturan Web', resource: 'site_settings' },
    { path: '/admin/permissions', icon: <ShieldCheck className="w-4.5 h-4.5 shrink-0" />, label: 'Hak Akses / RBAC', resource: 'roles' },
  ];

  // Dynamically filter sidebar items based on role-based permission read action
  const visibleMenuItems = menuItems.filter((item) => {
    if (!item.resource) return true;
    return permissions[item.resource]?.read === true;
  });

  const displayName = session?.user?.full_name || session?.user?.email?.split('@')[0] || 'Admin';
  const avatarChar = (displayName?.[0] || 'A').toUpperCase();

  const sidebarContent = (
    <>
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
            <img src="/logos/logo-smkn1.png" alt="Logo SMKN 1 Tana Tidung" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-extrabold tracking-wide text-white truncate">SMKN 1 TANA TIDUNG</span>
            <span className="text-[10px] font-bold text-[#FFC94A] uppercase tracking-widest mt-0.5">ADMIN CMS</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation lists */}
      <nav className="flex-1 py-4 flex flex-col gap-1 px-3 overflow-y-auto" aria-label="Menu Admin">
        {visibleMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all text-xs font-medium ${
                isActive
                  ? 'bg-[#1263D6] text-white font-bold shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        <div className="h-px bg-white/10 my-2.5 shrink-0" />
        <a
          href="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <Home className="w-4.5 h-4.5 shrink-0" />
          Ke Web Utama
        </a>
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors text-xs font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 w-full text-left"
        >
          <LogOut className="w-4.5 h-4.5 shrink-0" />
          Keluar
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#071D36] text-white flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup navigasi"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[#071D36] text-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Buka menu sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-xs sm:text-sm font-extrabold text-[#071D36] tracking-tight uppercase truncate">
              SMK Negeri 1 Tana Tidung Admin
            </h2>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-800 block leading-none">{displayName}</span>
              <span className="text-[9px] font-bold text-[#1263D6] uppercase tracking-wider inline-block mt-1 bg-[#EAF3FF] px-1.5 py-0.5 rounded font-mono border border-[#1263D6]/15">
                {role || 'Tamu'}
              </span>
            </div>
            <div className="w-9 h-9 bg-[#EAF3FF] text-[#1263D6] border border-[#1263D6]/20 rounded-full flex items-center justify-center font-extrabold text-sm">
              {avatarChar}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminApp() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/" 
        element={<ProtectedLayout><Dashboard /></ProtectedLayout>} 
      />
      <Route 
        path="/page-builder" 
        element={<ProtectedLayout><ProtectedRoute resource="page_sections" action="read"><PageBuilderPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/menu" 
        element={<ProtectedLayout><ProtectedRoute resource="menu_items" action="read"><ManageMenuPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/media" 
        element={<ProtectedLayout><ProtectedRoute resource="articles" action="read"><MediaLibraryPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/articles" 
        element={<ProtectedLayout><ProtectedRoute resource="articles" action="read"><ManageArticles /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/programs" 
        element={<ProtectedLayout><ProtectedRoute resource="programs" action="read"><ManagePrograms /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/custom-fields" 
        element={<ProtectedLayout><ProtectedRoute resource="custom_fields" action="read"><ManageCustomFieldsPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/faqs" 
        element={<ProtectedLayout><ProtectedRoute resource="articles" action="read"><ManageFAQs /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/hero" 
        element={<ProtectedLayout><ProtectedRoute resource="site_settings" action="read"><ManageHero /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/profile" 
        element={<ProtectedLayout><ProtectedRoute resource="site_settings" action="read"><ManageProfile /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/spmb" 
        element={<ProtectedLayout><ProtectedRoute resource="programs" action="read"><ManageSpmb /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/news-meta" 
        element={<ProtectedLayout><ProtectedRoute resource="articles" action="read"><ManageNews /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/contact" 
        element={<ProtectedLayout><ProtectedRoute resource="site_settings" action="read"><ManageContact /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/settings" 
        element={<ProtectedLayout><ProtectedRoute resource="site_settings" action="read"><SiteSettingsPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route 
        path="/permissions" 
        element={<ProtectedLayout><ProtectedRoute resource="roles" action="read"><ManagePermissionsPage /></ProtectedRoute></ProtectedLayout>} 
      />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
