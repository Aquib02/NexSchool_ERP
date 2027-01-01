import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  UserCheck,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import masterService from '../../services/masterService.js';
import rbacService from '../../services/rbacService.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export const EmployeeAccessPage = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [catalog, setCatalog] = useState({ modules: [], actions: [] });
  const [loadingList, setLoadingList] = useState(false);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable access policy state
  const [roleId, setRoleId] = useState('');
  const [useCustomAccess, setUseCustomAccess] = useState(true);
  const [moduleAccess, setModuleAccess] = useState({});
  const [grantSet, setGrantSet] = useState(new Set());
  const [denySet, setDenySet] = useState(new Set());
  const [expandedModules, setExpandedModules] = useState({});
  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 4500);
  };

  const loadInitialData = useCallback(async () => {
    try {
      setLoadingList(true);
      const [empRes, catRes, rolesRes] = await Promise.all([
        masterService.getEmployeesForAccess(search),
        masterService.getAccessCatalog(),
        rbacService.getRoles().catch(() => ({ data: [] })),
      ]);
      setEmployees(empRes.data || []);
      setCatalog(catRes.data || { modules: [], actions: [] });
      setRoles(rolesRes.data || []);
    } catch (err) {
      showBanner('error', err.message || 'Failed to load employees and access catalog');
    } finally {
      setLoadingList(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadInitialData();
    }, 220);
    return () => clearTimeout(t);
  }, [loadInitialData]);

  useEffect(() => {
    const targetUserId = searchParams.get('userId');
    if (targetUserId && targetUserId !== selectedUserId) {
      loadEmployeeConfig(targetUserId);
    }
  }, [searchParams]);

  const loadEmployeeConfig = async (userId) => {
    try {
      setSelectedUserId(userId);
      setLoadingConfig(true);
      const res = await masterService.getEmployeeAccessConfig(userId);
      const payload = res.data || res;
      const u = payload.user;
      const cat = payload.catalog || catalog;
      if (payload.catalog) setCatalog(payload.catalog);

      setSelectedUser(u);
      setRoleId(u.role?._id || '');
      setUseCustomAccess(Boolean(u.useCustomAccess));

      // Initialize moduleAccess map for every module in catalog
      const initModules = {};
      (cat.modules || []).forEach((m) => {
        const existingMod = u.moduleAccess?.[m.key];
        const subMap = {};
        (m.subModules || []).forEach((sm) => {
          subMap[sm.key] =
            existingMod?.subModules && typeof existingMod.subModules[sm.key] === 'boolean'
              ? existingMod.subModules[sm.key]
              : true;
        });
        initModules[m.key] = {
          enabled:
            existingMod && typeof existingMod.enabled === 'boolean'
              ? existingMod.enabled
              : !u.useCustomAccess,
          subModules: subMap,
        };
      });
      setModuleAccess(initModules);

      setGrantSet(new Set(u.permissionOverrides?.grant || []));
      setDenySet(new Set(u.permissionOverrides?.deny || []));
    } catch (err) {
      showBanner('error', err.message || 'Failed to load employee permissions');
    } finally {
      setLoadingConfig(false);
    }
  };

  const getRolePermCodes = () => {
    const roleObj = roles.find((r) => r._id === roleId) || selectedUser?.role;
    return new Set(
      (roleObj?.permissions || []).map((p) => (typeof p === 'string' ? p : p.code)).filter(Boolean)
    );
  };

  const isActionEffective = (resource, actionKey) => {
    const code = `${resource}:${actionKey}`;
    if (selectedUser?.role?.name === 'SUPER_ADMIN') return true;
    if (denySet.has(code)) return false;
    if (grantSet.has(code)) return true;
    const rolePerms = getRolePermCodes();
    return rolePerms.has('*:*') || rolePerms.has(code);
  };

  const toggleActionPermission = (resource, actionKey) => {
    const code = `${resource}:${actionKey}`;
    const currentlyAllowed = isActionEffective(resource, actionKey);
    const rolePerms = getRolePermCodes();
    const roleHasIt = rolePerms.has('*:*') || rolePerms.has(code);

    const nextGrant = new Set(grantSet);
    const nextDeny = new Set(denySet);

    if (currentlyAllowed) {
      // Turn OFF
      nextGrant.delete(code);
      if (roleHasIt) nextDeny.add(code);
    } else {
      // Turn ON
      nextDeny.delete(code);
      if (!roleHasIt) nextGrant.add(code);
    }

    setGrantSet(nextGrant);
    setDenySet(nextDeny);
  };

  const toggleModule = (modKey) => {
    setUseCustomAccess(true);
    setModuleAccess((prev) => ({
      ...prev,
      [modKey]: {
        ...(prev[modKey] || { subModules: {} }),
        enabled: !(prev[modKey]?.enabled),
      },
    }));
  };

  const toggleSubModule = (modKey, subKey) => {
    setUseCustomAccess(true);
    setModuleAccess((prev) => ({
      ...prev,
      [modKey]: {
        ...(prev[modKey] || { enabled: true, subModules: {} }),
        subModules: {
          ...(prev[modKey]?.subModules || {}),
          [subKey]: !(prev[modKey]?.subModules?.[subKey] ?? true),
        },
      },
    }));
  };

  const handleSavePolicy = async () => {
    if (!selectedUserId) return;
    try {
      setSaving(true);
      const res = await masterService.updateEmployeeAccessConfig(selectedUserId, {
        roleId,
        useCustomAccess,
        moduleAccess,
        permissionOverrides: {
          grant: Array.from(grantSet),
          deny: Array.from(denySet),
        },
      });
      showBanner('success', res.message || 'Employee module & action access saved successfully.');
      await loadEmployeeConfig(selectedUserId);
      await loadInitialData();
    } catch (err) {
      showBanner('error', err.message || 'Failed to update employee permissions');
    } finally {
      setSaving(false);
    }
  };

  const empProfile = selectedUser?.employeeId;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Employee-Wise Module & Permission Access Control
            </h1>
            <p className="text-xs text-slate-500">
              Control individual module ON/OFF toggles, sub-modules, and View/Add/Edit/Delete/Approve/Import/Export/Configure permissions.
            </p>
          </div>
        </div>
      </div>

      {banner.text && (
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs font-semibold flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            {banner.text}
          </span>
          <button onClick={() => setBanner({ type: '', text: '' })} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: EMPLOYEE SEARCH & SELECTION */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col max-h-[78vh]">
          <div className="p-3 border-b border-slate-200 bg-slate-50/70">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, Employee ID, username..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
            {loadingList ? (
              <div className="py-8 flex justify-center">
                <LoadingSpinner size="sm" message="Searching employees..." />
              </div>
            ) : employees.length === 0 ? (
              <p className="p-6 text-xs text-center text-slate-400">No matching employees found.</p>
            ) : (
              employees.map((u) => {
                const emp = u.employeeId;
                const fullName = emp ? `${emp.firstName} ${emp.lastName}` : u.username;
                const isSelected = u._id === selectedUserId;
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => loadEmployeeConfig(u._id)}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{fullName}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {u.role?.displayName || u.role?.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
                      <span>
                        @{u.username} {emp?.employeeId ? `• ${emp.employeeId}` : ''}
                      </span>
                      {u.useCustomAccess && (
                        <span className="text-[10px] font-semibold text-indigo-600">Custom Policy</span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT: ACCESS CONTROL MATRIX */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {!selectedUserId ? (
            <div className="py-20 text-center px-6">
              <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700">Select an Employee</h3>
              <p className="text-xs text-slate-500 mt-1">
                Choose any employee from the left panel to configure module toggles, sub-modules, and action-level permissions.
              </p>
            </div>
          ) : loadingConfig ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="md" message="Loading employee access matrix..." />
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {/* Employee Summary & Role / Mode Bar */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      {empProfile ? `${empProfile.firstName} ${empProfile.lastName}` : selectedUser?.username}
                    </h2>
                    {empProfile?.employeeId && (
                      <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                        {empProfile.employeeId}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    @{selectedUser?.username}
                    {empProfile?.departmentId?.name ? ` • ${empProfile.departmentId.name}` : ''}
                    {empProfile?.designationId?.title ? ` (${empProfile.designationId.title})` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-semibold"
                  >
                    {roles.map((r) => (
                      <option key={r._id} value={r._id}>
                        Role: {r.displayName || r.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setUseCustomAccess((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      useCustomAccess
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {useCustomAccess ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {useCustomAccess ? 'Custom Overrides: ON' : 'Using Role Defaults'}
                  </button>
                </div>
              </div>

              {/* Module Access + Granular Actions Matrix */}
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Module</th>
                      <th className="py-2.5 px-2 text-center">Access</th>
                      {catalog.actions.map((act) => (
                        <th key={act.key} className="py-2.5 px-2 text-center">
                          {act.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {catalog.modules.map((mod) => {
                      const modState = moduleAccess[mod.key] || { enabled: true, subModules: {} };
                      const isExpanded = !!expandedModules[mod.key];

                      return (
                        <React.Fragment key={mod.key}>
                          <tr className={modState.enabled ? 'bg-white' : 'bg-slate-50/70 opacity-75'}>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-1.5">
                                {mod.subModules?.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedModules((p) => ({ ...p, [mod.key]: !p[mod.key] }))
                                    }
                                    className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                                    title="Expand sub-modules"
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                                <div>
                                  <div className="font-bold text-slate-800">{mod.label}</div>
                                  <div className="text-[10px] text-slate-400">{mod.subModules?.length || 0} sub-sections</div>
                                </div>
                              </div>
                            </td>

                            {/* Module ON/OFF Toggle */}
                            <td className="py-2.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => toggleModule(mod.key)}
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                                  modState.enabled
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                    : 'bg-rose-50 text-rose-600 border-rose-200'
                                }`}
                              >
                                {modState.enabled ? 'ON' : 'OFF'}
                              </button>
                            </td>

                            {/* Action Checkboxes */}
                            {catalog.actions.map((act) => {
                              const checked = isActionEffective(mod.resource, act.key);
                              return (
                                <td key={act.key} className="py-2.5 px-2 text-center">
                                  <input
                                    type="checkbox"
                                    disabled={!modState.enabled}
                                    checked={modState.enabled && checked}
                                    onChange={() => toggleActionPermission(mod.resource, act.key)}
                                    className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 cursor-pointer disabled:opacity-40"
                                  />
                                </td>
                              );
                            })}
                          </tr>

                          {/* Sub-Module Toggles */}
                          {isExpanded && mod.subModules?.length > 0 && (
                            <tr className="bg-slate-50/80">
                              <td colSpan={2 + catalog.actions.length} className="px-6 py-2.5">
                                <div className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                                  Sub-Module Access ({mod.label})
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {mod.subModules.map((sm) => {
                                    const smEnabled = modState.subModules?.[sm.key] !== false;
                                    return (
                                      <button
                                        key={sm.key}
                                        type="button"
                                        disabled={!modState.enabled}
                                        onClick={() => toggleSubModule(mod.key, sm.key)}
                                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer disabled:opacity-40 ${
                                          modState.enabled && smEnabled
                                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                            : 'bg-white text-slate-400 border-slate-200 line-through'
                                        }`}
                                      >
                                        {sm.label}: {modState.enabled && smEnabled ? 'ON' : 'OFF'}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Save / Reset Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="text-[11px] text-slate-500">
                  Changes take effect immediately on the employee's next request (no re-login needed).
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadEmployeeConfig(selectedUserId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSavePolicy}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saving ? 'Saving Policy...' : 'Save Access Policy'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeAccessPage;
