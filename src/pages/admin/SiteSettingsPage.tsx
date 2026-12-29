import React, { useState } from 'react';
import { useSiteSettings, SiteSetting } from '../../hooks/useSiteSettings';
import { motion } from 'motion/react';
import { 
  Settings, Save, RefreshCw, Check, Loader2, AlertCircle, 
  HelpCircle, ToggleLeft, ToggleRight, Palette, BellRing, Eye, Sliders
} from 'lucide-react';

export function SiteSettingsPage() {
  const { settingsList, loading, error, refresh, updateSetting } = useSiteSettings();
  const [updatingKeys, setUpdatingKeys] = useState<Record<string, boolean>>({});
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [localToasts, setLocalToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' }>>([]);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setLocalToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setLocalToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // Sync state once data loads
  React.useEffect(() => {
    if (settingsList.length > 0) {
      const vals: Record<string, any> = {};
      settingsList.forEach(item => {
        vals[item.key] = item.value;
      });
      setFormValues(vals);
    }
  }, [settingsList]);

  const handleValueChange = (key: string, value: any) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSetting = async (key: string) => {
    setUpdatingKeys(prev => ({ ...prev, [key]: true }));
    const valueToSave = formValues[key];
    
    const { error: saveErr } = await updateSetting(key, valueToSave);
    
    setUpdatingKeys(prev => ({ ...prev, [key]: false }));
    
    if (saveErr) {
      triggerToast(`Gagal menyimpan "${key}": ${saveErr.message || saveErr}`, 'error');
    } else {
      triggerToast(`Konfigurasi "${key}" berhasil diperbarui!`, 'success');
    }
  };

  // Helper to get matching settings icon
  const getSettingIcon = (key: string) => {
    switch (key) {
      case 'spmb_open':
        return <BellRing className="w-5 h-5 text-amber-500" />;
      case 'maintenance_mode':
        return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'theme_primary_color':
        return <Palette className="w-5 h-5 text-blue-500" />;
      case 'hero_badge_text':
        return <Sliders className="w-5 h-5 text-[#0057C2]" />;
      default:
        return <Settings className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-4xl"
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
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Pengaturan Website</h1>
          <p className="text-xs text-slate-500 mt-1">Konfigurasi variabel global situs secara real-time dan aman</p>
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

      {loading && settingsList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-20 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#0057C2]" />
          <span className="text-sm text-slate-500 font-medium">Memuat konfigurasi...</span>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center text-rose-700">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
          <h4 className="font-bold">Gagal Memuat Pengaturan</h4>
          <p className="text-sm text-rose-600 mt-1">{error}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {settingsList.map((setting) => {
            const val = formValues[setting.key];
            const isSaving = updatingKeys[setting.key] || false;
            
            // Detect type of the configuration value
            const isBool = typeof setting.value === 'boolean';
            const isNum = typeof setting.value === 'number';
            const isColor = setting.key.includes('color') || (typeof setting.value === 'string' && setting.value.startsWith('#'));

            return (
              <motion.div 
                key={setting.id}
                whileHover={{ y: -1 }}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:shadow-md"
              >
                {/* Meta details */}
                <div className="space-y-1.5 md:max-w-md flex gap-4 items-start">
                  <div className="p-3 bg-slate-50 rounded-xl shrink-0 mt-0.5 border border-slate-100">
                    {getSettingIcon(setting.key)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm md:text-base flex items-center gap-2">
                      {setting.label}
                      <span className="font-mono text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase font-normal">{setting.key}</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-light leading-relaxed mt-0.5">{setting.description || 'Tidak ada deskripsi tambahan.'}</p>
                  </div>
                </div>

                {/* Form Inputs & Controls */}
                <div className="flex items-center gap-4 shrink-0 justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-50">
                  <div className="flex-1 md:flex-none">
                    
                    {/* BOOLEAN TOGGLE */}
                    {isBool && (
                      <button
                        type="button"
                        onClick={() => handleValueChange(setting.key, !val)}
                        className={`relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          val ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            val ? 'translate-x-5.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    )}

                    {/* COLOR INPUT */}
                    {!isBool && isColor && (
                      <div className="flex items-center gap-2 border border-slate-200 rounded-xl p-1.5 bg-slate-50">
                        <input 
                          type="color" 
                          value={val || '#0057C2'} 
                          onChange={e => handleValueChange(setting.key, e.target.value)}
                          className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 overflow-hidden bg-transparent shrink-0"
                        />
                        <input 
                          type="text" 
                          value={val || '#0057C2'}
                          onChange={e => handleValueChange(setting.key, e.target.value)}
                          className="w-20 text-xs font-mono text-slate-700 uppercase outline-none bg-transparent"
                        />
                      </div>
                    )}

                    {/* NUMBER INPUT */}
                    {!isBool && !isColor && isNum && (
                      <input 
                        type="number" 
                        value={val !== undefined ? val : 0}
                        onChange={e => handleValueChange(setting.key, Number(e.target.value))}
                        className="w-32 text-sm p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none font-semibold text-slate-800"
                      />
                    )}

                    {/* GENERAL STRING INPUT */}
                    {!isBool && !isColor && !isNum && (
                      <input 
                        type="text" 
                        value={val || ''}
                        onChange={e => handleValueChange(setting.key, e.target.value)}
                        className="w-full md:w-64 text-sm p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0057C2] focus:border-[#0057C2] outline-none text-slate-800 font-medium"
                      />
                    )}

                  </div>

                  {/* Single Setting Trigger Action */}
                  <button
                    onClick={() => handleSaveSetting(setting.key)}
                    disabled={isSaving || val === setting.value}
                    className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-sm ${
                      val === setting.value 
                        ? 'bg-slate-100 text-slate-400 border border-slate-100 cursor-not-allowed shadow-none' 
                        : 'bg-[#0057C2] hover:bg-[#003B8E] text-white hover:shadow-md'
                    }`}
                  >
                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Simpan
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Bottom Information Card */}
      <div className="p-4 rounded-2xl bg-[#0057C2]/5 border border-[#0057C2]/10 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-[#0057C2] shrink-0 mt-0.5" />
        <div className="text-xs text-[#0057C2] leading-relaxed">
          <span className="font-bold block mb-0.5">Catatan Penggunaan Admin:</span>
          Perubahan pada konfigurasi di atas langsung merujuk ke basis data MySQL melalui API server dan diaplikasikan secara instan kepada seluruh pengunjung website SMKN 1 Tana Tidung tanpa perlu memuat ulang kode web.
        </div>
      </div>
    </motion.div>
  );
}
export default SiteSettingsPage;
