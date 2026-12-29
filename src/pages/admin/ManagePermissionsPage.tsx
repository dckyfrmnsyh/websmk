import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { 
  ShieldCheck, Loader2, Save, UserCheck, Check, 
  AlertCircle, Key, Users, Info 
} from 'lucide-react';
import { AdminRole, AdminPermission, AdminUser } from '../../types';
import { AdminToastContainer, useAdminToast } from '../../components/admin/AdminFeedback';

export default function ManagePermissionsPage() {
  const { role: currentUserRole } = useAuth();
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [updatingPerm, setUpdatingPerm] = useState<string | null>(null);
  const [updatingUserRole, setUpdatingUserRole] = useState<string | null>(null);
  const { toasts, showToast, removeToast } = useAdminToast();

  // Constants
  const RESOURCES = [
    { key: 'articles', label: 'Artikel & Berita (articles)' },
    { key: 'programs', label: 'Program Keahlian (programs)' },
    { key: 'menu_items', label: 'Menu Navigasi (menu_items)' },
    { key: 'site_settings', label: 'Pengaturan Situs (site_settings)' },
    { key: 'page_sections', label: 'Page Builder (page_sections)' },
    { key: 'custom_fields', label: 'Metadata Custom Fields' }
  ];

  const ACTIONS: ('create' | 'read' | 'update' | 'delete')[] = ['create', 'read', 'update', 'delete'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    try {
      const data = await api.get<{
        roles: AdminRole[];
        permissions: AdminPermission[];
        adminUsers: any[];
      }>('/api/admin/rbac');

      const rolesData = data?.roles || [];
      setRoles(rolesData);

      // Set default selected role (preferably content_editor if exists, otherwise first)
      if (rolesData.length > 0) {
        const editor = rolesData.find((r) => r.role_name === 'content_editor');
        setSelectedRoleId(editor ? editor.id : rolesData[0].id);
      }

      setPermissions(data?.permissions || []);
      setAdminUsers(data?.adminUsers || []);
    } catch (err) {
      console.error('Failed to fetch permissions data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check if a permission is allowed
  const isAllowed = (roleId: string, resource: string, action: string) => {
    // super_admin is always allowed
    const roleObj = roles.find(r => r.id === roleId);
    if (roleObj?.role_name === 'super_admin') return true;

    const match = permissions.find(p => p.role_id === roleId && p.resource === resource && p.action === action);
    return match ? match.allowed : false;
  };

  // Toggle permission
  const handleTogglePermission = async (roleId: string, resource: string, action: 'create' | 'read' | 'update' | 'delete') => {
    const key = `${roleId}-${resource}-${action}`;
    setUpdatingPerm(key);

    const currentValue = isAllowed(roleId, resource, action);
    const roleObj = roles.find((r) => r.id === roleId);

    if (roleObj?.role_name === 'super_admin') {
      showToast('Role super_admin memiliki izin mutlak yang tidak dapat dinonaktifkan.', 'info');
      setUpdatingPerm(null);
      return;
    }

    try {
      await api.put('/api/admin/permissions', {
        role_id: roleId,
        resource,
        action,
        allowed: !currentValue,
      });

      // Refresh permissions
      const data = await api.get<{ permissions: AdminPermission[] }>('/api/admin/rbac');
      if (data?.permissions) setPermissions(data.permissions);
      showToast('Hak akses berhasil diperbarui.');
    } catch (err) {
      console.error('Failed to toggle permission:', err);
      showToast('Gagal mengubah hak akses: ' + getErrorMessage(err), 'error');
    } finally {
      setUpdatingPerm(null);
    }
  };

  // Handle changing user role
  const handleChangeUserRole = async (adminUserId: string, newRoleId: string) => {
    setUpdatingUserRole(adminUserId);
    try {
      const updated = await api.put<any>(`/api/admin/users/${encodeURIComponent(adminUserId)}/role`, {
        role_id: newRoleId,
      });

      // Update local state to reflect the change
      setAdminUsers(
        adminUsers.map((u) => {
          if (u.id === adminUserId) {
            return { ...u, role_id: newRoleId, admin_roles: updated?.admin_roles ?? u.admin_roles };
          }
          return u;
        })
      );
      showToast('Role pengguna admin berhasil diperbarui.');
    } catch (err) {
      console.error('Failed to update user role:', err);
      showToast('Gagal memperbarui role admin: ' + getErrorMessage(err), 'error');
    } finally {
      setUpdatingUserRole(null);
    }
  };

  const selectedRole = roles.find(r => r.id === selectedRoleId);

  return (
    <div className="space-y-8">
      <AdminToastContainer toasts={toasts} onClose={removeToast} />
      {/* Title Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-[#0057C2]" />
          Hak Akses & Role-Based Permissions (RBAC)
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-light">
          Kelola peran pengguna administratif, definisikan matriks perizinan modul secara real-time dan terintegrasi dengan server API.
        </p>
      </div>

      {loading ? (
        <div className="min-h-[300px] flex flex-col justify-center items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#0057C2]" />
          <span className="text-xs text-slate-500 font-medium">Menyelaraskan matriks keamanan sistem...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Permissions Matrix Panel (Left) */}
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
              
              {/* Role Picker Headers */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Key className="w-4 h-4 text-slate-400" /> Matriks Otorisasi Peran
                  </h2>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">Pilih role untuk mengubah matriks perizinannya</p>
                </div>

                <div className="flex items-center gap-2">
                  {roles.map(role => (
                    <button
                      key={role.id}
                      onClick={() => setSelectedRoleId(role.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
                        selectedRoleId === role.id 
                          ? 'bg-[#0057C2] text-white' 
                          : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-100'
                      }`}
                    >
                      {role.role_name.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {selectedRole?.role_name === 'super_admin' && (
                <div className="bg-[#0057C2]/5 border border-[#0057C2]/15 rounded-2xl p-4 text-xs text-[#0057C2] font-medium flex items-start gap-2.5">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Role Super Admin Terproteksi:</span>
                    <p className="font-light mt-0.5 leading-relaxed">Role <span className="font-mono bg-white border border-[#0057C2]/20 px-1 py-0.5 rounded text-[10px] font-bold">super_admin</span> memiliki hak bypass mutlak melalui pemeriksaan izin di server API. Seluruh matriks di bawah ini terkunci aktif secara default.</p>
                  </div>
                </div>
              )}

              {/* Matrix Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 pr-4 font-bold">Nama Resource / Modul</th>
                      {ACTIONS.map(act => (
                        <th key={act} className="py-3 text-center font-bold w-24">
                          {act === 'create' ? 'CREATE (+)' : act === 'read' ? 'READ (Lihat)' : act === 'update' ? 'UPDATE' : 'DELETE'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {RESOURCES.map(res => (
                      <tr key={res.key} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 pr-4">
                          <span className="font-bold text-slate-800">{res.label.split(' ')[0]}</span>
                          <span className="font-mono text-[9px] text-slate-400 block mt-0.5">{res.label}</span>
                        </td>
                        
                        {ACTIONS.map(action => {
                          const allowed = isAllowed(selectedRoleId, res.key, action);
                          const keyId = `${selectedRoleId}-${res.key}-${action}`;
                          const isUpdating = updatingPerm === keyId;
                          const isSuperAdmin = selectedRole?.role_name === 'super_admin';

                          return (
                            <td key={action} className="py-3 text-center">
                              {isUpdating ? (
                                <Loader2 className="w-4.5 h-4.5 animate-spin text-[#0057C2] mx-auto" />
                              ) : (
                                <button
                                  type="button"
                                  disabled={isSuperAdmin}
                                  onClick={() => handleTogglePermission(selectedRoleId, res.key, action)}
                                  className={`inline-flex items-center justify-center p-1 rounded-lg border transition-all ${
                                    allowed 
                                      ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                                      : 'bg-slate-50 border-slate-200 text-slate-300'
                                  } ${isSuperAdmin ? 'opacity-85 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
                                >
                                  {allowed ? (
                                    <Check className="w-4.5 h-4.5 stroke-[3]" />
                                  ) : (
                                    <div className="w-4.5 h-4.5 flex items-center justify-center font-bold text-[9px]">-</div>
                                  )}
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>

          {/* User List & Role Mapping (Right Panel) */}
          <div className="xl:col-span-1 space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Users className="w-4.5 h-4.5 text-slate-400" /> Mapping Pengguna Admin ({adminUsers.length})
                </h2>
                <p className="text-[10px] text-slate-400 font-light mt-0.5">Kelola peranan akun administratif terdaftar</p>
              </div>

              {adminUsers.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-light">
                  Belum ada user admin yang terdaftar di admin_users.
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
                  {adminUsers.map((user) => (
                    <div 
                      key={user.id} 
                      className="p-3.5 border border-slate-100 rounded-2xl space-y-3 bg-slate-50/40 hover:bg-slate-50 transition-all"
                    >
                      <div className="flex items-center justify-between min-w-0">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 truncate">{user.full_name}</h4>
                          <p className="text-[10px] text-slate-400 font-light truncate mt-0.5">UUID: {user.user_id.slice(0, 8)}...</p>
                        </div>
                        
                        <div className="shrink-0 text-right">
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                            user.admin_roles?.role_name === 'super_admin' 
                              ? 'bg-[#0057C2]/5 text-[#0057C2] border-[#0057C2]/15' 
                              : 'bg-purple-50 text-purple-700 border-purple-100'
                          }`}>
                            {user.admin_roles?.role_name?.replace('_', ' ') || 'Editor'}
                          </span>
                        </div>
                      </div>

                      {/* Role dropdown modifier */}
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100/70">
                        <span className="text-[10px] text-slate-400 font-light">Modifikasi Peran:</span>
                        {updatingUserRole === user.id ? (
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                            <Loader2 className="w-3 h-3 animate-spin text-[#0057C2]" /> Menyimpan...
                          </div>
                        ) : (
                          <select
                            value={user.role_id}
                            onChange={(e) => handleChangeUserRole(user.id, e.target.value)}
                            disabled={currentUserRole !== 'super_admin'}
                            className="flex-1 text-[10px] p-1.5 bg-white border border-slate-200 rounded-lg outline-none font-bold text-slate-700 focus:ring-1 focus:ring-[#0057C2] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {roles.map(r => (
                              <option key={r.id} value={r.id}>
                                {r.role_name.replace('_', ' ').toUpperCase()}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
export { ManagePermissionsPage };
