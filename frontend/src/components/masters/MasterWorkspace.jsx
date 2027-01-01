import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit2,
  ArrowLeft,
  Save,
  RotateCcw,
  History,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import masterService from '../../services/masterService.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';

/**
 * Reusable ERP Master Configuration Workspace
 * Follows Investigation Master pattern:
 * - Module-specific title & entity tabs
 * - Top Search + Active / Inactive / Both filter + Create New
 * - Compact table view with inline status toggle
 * - Grouped Configuration Form + Save / Reset / Back to List + Audit Log
 */
export const MasterWorkspace = ({
  moduleKey,
  title,
  subtitle,
  icon: HeaderIcon,
  entities = [],
}) => {
  const [activeEntityKey, setActiveEntityKey] = useState(entities[0]?.key || '');
  const activeEntity = entities.find((e) => e.key === activeEntityKey) || entities[0];

  // List & filter state
  const [mode, setMode] = useState('list'); // 'list' | 'form'
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('both'); // 'active' | 'inactive' | 'both'
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });

  // Form & Audit state
  const [editingId, setEditingId] = useState(null);
  const [selectedRecordMeta, setSelectedRecordMeta] = useState(null);
  const [formData, setFormData] = useState({});
  const [initialFormData, setInitialFormData] = useState({});
  const [formTab, setFormTab] = useState('config'); // 'config' | 'audit'
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Dynamic reference options loaded per entity (e.g., classes, departments, sessions)
  const [refOptions, setRefOptions] = useState({});

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 4500);
  };

  const loadRecords = useCallback(async () => {
    if (!activeEntity) return;
    try {
      setLoading(true);
      const res = await masterService.list(moduleKey, activeEntity.key, {
        search: search.trim(),
        status: statusFilter,
        page,
        limit: 25,
        ...(sortBy ? { sortBy, sortOrder } : {}),
      });
      const payload = res.data || res;
      setRecords(payload.records || []);
      setPagination(payload.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      showBanner('error', err.message || 'Failed to load master records');
    } finally {
      setLoading(false);
    }
  }, [moduleKey, activeEntity, search, statusFilter, page, sortBy, sortOrder]);

  useEffect(() => {
    setMode('list');
    setEditingId(null);
    setSelectedRecordMeta(null);
    setPage(1);
    setSearch('');
    setSortBy('');
    setSortOrder('asc');
  }, [activeEntityKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRecords();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  // Load relational dropdown options if entity defines loadRefs
  useEffect(() => {
    if (activeEntity?.loadRefs) {
      activeEntity.loadRefs().then((opts) => setRefOptions(opts || {})).catch(() => {});
    } else {
      setRefOptions({});
    }
  }, [activeEntity]);

  const buildDefaultForm = () => {
    const defaults = {};
    (activeEntity?.groups || []).forEach((grp) => {
      grp.fields.forEach((f) => {
        if (f.path) {
          const [parent, child] = f.path.split('.');
          defaults[parent] = defaults[parent] || {};
          defaults[parent][child] = f.defaultValue ?? '';
        } else {
          defaults[f.name] = f.defaultValue ?? (f.type === 'toggle' ? true : '');
        }
      });
    });
    return defaults;
  };

  const handleAddNew = () => {
    const defaults = buildDefaultForm();
    setEditingId(null);
    setSelectedRecordMeta(null);
    setFormData(defaults);
    setInitialFormData(defaults);
    setFormTab('config');
    setAuditLogs([]);
    setMode('form');
  };

  const handleSelectRecord = async (record) => {
    const mapped = activeEntity.mapRecordToForm
      ? activeEntity.mapRecordToForm(record)
      : { ...buildDefaultForm(), ...record };
    setEditingId(record._id);
    setSelectedRecordMeta({
      createdBy: record.createdBy?.username || null,
      updatedBy: record.updatedBy?.username || null,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
    setFormData(mapped);
    setInitialFormData(mapped);
    setFormTab('config');
    setMode('form');

    try {
      setLoadingAudit(true);
      const res = await masterService.getAudit(moduleKey, activeEntity.key, record._id);
      setAuditLogs(res.data || []);
    } catch {
      setAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleFieldChange = (field, value) => {
    if (field.path) {
      const [parent, child] = field.path.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: { ...(prev[parent] || {}), [child]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field.name]: value }));
    }
  };

  const getFieldValue = (field) => {
    if (field.path) {
      const [parent, child] = field.path.split('.');
      return formData?.[parent]?.[child] ?? '';
    }
    return formData?.[field.name] ?? '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = activeEntity.mapFormToPayload
        ? activeEntity.mapFormToPayload(formData)
        : formData;

      if (editingId) {
        await masterService.update(moduleKey, activeEntity.key, editingId, payload);
        showBanner('success', `${activeEntity.singularLabel || 'Configuration'} updated successfully.`);
      } else {
        await masterService.create(moduleKey, activeEntity.key, payload);
        showBanner('success', `${activeEntity.singularLabel || 'Configuration'} created successfully.`);
      }
      setMode('list');
      setEditingId(null);
      await loadRecords();
    } catch (err) {
      showBanner('error', err.message || 'Validation or save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRowStatus = async (e, record) => {
    e.stopPropagation();
    try {
      const res = await masterService.toggleStatus(moduleKey, activeEntity.key, record._id);
      showBanner('success', res.message || 'Status updated');
      await loadRecords();
    } catch (err) {
      showBanner('error', err.message || 'Unable to change status');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await masterService.exportRecords(moduleKey, activeEntity.key);
      const rows = res.data || [];
      if (rows.length === 0) {
        showBanner('error', 'No records available to export');
        return;
      }
      const cols = activeEntity.columns.map((c) => c.key);
      const header = cols.join(',');
      const lines = rows.map((r) =>
        cols
          .map((c) => {
            const val = c.split('.').reduce((acc, k) => acc?.[k], r);
            return `"${String(val ?? '').replace(/"/g, '""')}"`;
          })
          .join(',')
      );
      const csv = [header, ...lines].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${moduleKey}_${activeEntity.key}_master.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showBanner('success', `Exported ${rows.length} records to CSV`);
    } catch (err) {
      showBanner('error', err.message || 'Export failed');
    }
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        showBanner('error', 'CSV file must contain a header row and at least one data row');
        return;
      }
      const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
      const parsed = lines.slice(1).map((line) => {
        const vals = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
        const obj = {};
        headers.forEach((h, idx) => {
          obj[h] = vals[idx] ?? '';
        });
        return obj;
      });
      const res = await masterService.importRecords(moduleKey, activeEntity.key, parsed);
      showBanner('success', res.message || 'Bulk import completed');
      await loadRecords();
    } catch (err) {
      showBanner('error', err.message || 'Bulk import failed');
    } finally {
      e.target.value = '';
    }
  };

  const isRecordActive = (rec) => {
    if (activeEntity.statusField === 'status') {
      return rec.status === (activeEntity.activeStatusValue || 'Active');
    }
    if (activeEntity.statusField === 'isAvailable') {
      return rec.isAvailable !== false;
    }
    return rec.isActive !== false;
  };

  return (
    <div className="space-y-4">
      {/* Compact ERP Header */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {HeaderIcon && (
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </div>
          )}
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">{title}</h1>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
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

      {/* Entity Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl px-2 pt-2 flex items-center gap-1 overflow-x-auto">
        {entities.map((ent) => {
          const active = ent.key === activeEntity?.key;
          return (
            <button
              key={ent.key}
              type="button"
              onClick={() => setActiveEntityKey(ent.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              {ent.label}
            </button>
          );
        })}
      </div>

      {/* VIEW 1: SEARCH & LIST */}
      {mode === 'list' && activeEntity && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Search + Active/Inactive/Both Filters + Add New */}
          <div className="p-3 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search ${activeEntity.label.toLowerCase()} by name, code, ID...`}
                  className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                {[
                  { id: 'both', label: 'Both' },
                  { id: 'active', label: 'Active' },
                  { id: 'inactive', label: 'Inactive' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt.id);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      statusFilter === opt.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddNew}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add {activeEntity.singularLabel || 'Record'}</span>
            </button>
          </div>

          {/* Compact Table */}
          {loading ? (
            <div className="py-10 flex justify-center">
              <LoadingSpinner size="md" message={`Loading ${activeEntity.label}...`} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    {activeEntity.columns.map((col) => {
                      const sortField = col.key.includes('.') ? '' : col.key;
                      const isSorted = sortField && sortBy === sortField;
                      return (
                        <th
                          key={col.key}
                          onClick={() => {
                            if (!sortField) return;
                            if (sortBy === sortField) {
                              setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                            } else {
                              setSortBy(sortField);
                              setSortOrder('asc');
                            }
                          }}
                          className={`py-2.5 px-3 select-none ${sortField ? 'cursor-pointer hover:text-slate-800' : ''}`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {col.label}
                            {isSorted && <span>{sortOrder === 'asc' ? '▲' : '▼'}</span>}
                          </span>
                        </th>
                      );
                    })}
                    {activeEntity.supportsStatus !== false && (
                      <th className="py-2.5 px-3 text-center">Status</th>
                    )}
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.length === 0 ? (
                    <tr>
                      <td
                        colSpan={activeEntity.columns.length + 2}
                        className="py-10 text-center text-slate-400"
                      >
                        No {activeEntity.label.toLowerCase()} found. Click "Add {activeEntity.singularLabel || 'Record'}" to create one.
                      </td>
                    </tr>
                  ) : (
                    records.map((rec) => {
                      const active = isRecordActive(rec);
                      return (
                        <tr
                          key={rec._id}
                          onClick={() => handleSelectRecord(rec)}
                          className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                        >
                          {activeEntity.columns.map((col) => (
                            <td key={col.key} className="py-2.5 px-3 text-slate-700">
                              {col.render
                                ? col.render(rec)
                                : col.key.split('.').reduce((acc, k) => acc?.[k], rec) ?? '—'}
                            </td>
                          ))}
                          {activeEntity.supportsStatus !== false && (
                            <td
                              className="py-2.5 px-3 text-center"
                              onClick={(e) => handleToggleRowStatus(e, rec)}
                            >
                              <button
                                type="button"
                                title={active ? 'Click to deactivate' : 'Click to activate'}
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                  active
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-500 border-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    active ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                                {active ? 'Active' : 'Inactive'}
                              </button>
                            </td>
                          )}
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectRecord(rec);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 rounded-md cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                              Configure
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-3 py-2 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: CONFIGURATION FORM & AUDIT LOG */}
      {mode === 'form' && activeEntity && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Form Sub-header */}
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to List
              </button>
              <span className="text-xs font-bold text-slate-800">
                {editingId
                  ? `Edit ${activeEntity.singularLabel || 'Configuration'}`
                  : `New ${activeEntity.singularLabel || 'Configuration'}`}
              </span>
            </div>

            {editingId && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFormTab('config')}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    formTab === 'config' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Configuration
                </button>
                <button
                  type="button"
                  onClick={() => setFormTab('audit')}
                  className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1 cursor-pointer ${
                    formTab === 'audit' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                  }`}
                >
                  <History className="w-3 h-3" />
                  Audit Log ({auditLogs.length})
                </button>
              </div>
            )}
          </div>

          {formTab === 'config' ? (
            <form onSubmit={handleSave} className="p-4 space-y-5">
              {(activeEntity.groups || []).map((group, gIdx) => (
                <div key={gIdx} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/30">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-200">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {group.fields.map((field) => {
                      if (field.showIf && !field.showIf(formData)) return null;
                      const val = getFieldValue(field);
                      const options = field.optionsKey
                        ? refOptions[field.optionsKey] || []
                        : field.options || [];

                      if (field.type === 'toggle') {
                        return (
                          <div key={field.name || field.path} className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                            <span className="text-xs font-semibold text-slate-700">
                              {field.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFieldChange(field, !Boolean(val))}
                              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                                Boolean(val) ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                  Boolean(val) ? 'translate-x-4.5' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={field.name || field.path}
                          className={field.colSpan === 2 ? 'md:col-span-2' : field.colSpan === 3 ? 'md:col-span-2 lg:col-span-3' : ''}
                        >
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            {field.label} {field.required && <span className="text-rose-500">*</span>}
                          </label>
                          {field.type === 'select' ? (
                            <select
                              required={field.required}
                              value={val}
                              onChange={(e) => handleFieldChange(field, e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                            >
                              <option value="">Select {field.label}</option>
                              {options.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : field.type === 'textarea' ? (
                            <textarea
                              rows={2}
                              required={field.required}
                              placeholder={field.placeholder || ''}
                              value={val}
                              onChange={(e) => handleFieldChange(field, e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                            />
                          ) : (
                            <input
                              type={field.type || 'text'}
                              required={field.required}
                              min={field.min}
                              max={field.max}
                              placeholder={field.placeholder || ''}
                              value={val}
                              onChange={(e) =>
                                handleFieldChange(
                                  field,
                                  field.type === 'number' && e.target.value !== ''
                                    ? Number(e.target.value)
                                    : e.target.value
                                )
                              }
                              className={`w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 ${
                                field.uppercase ? 'uppercase' : ''
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Created By / Updated By Metadata */}
              {editingId && selectedRecordMeta && (
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Created: <strong className="text-slate-700">{selectedRecordMeta.createdBy || 'System'}</strong>
                    {selectedRecordMeta.createdAt ? ` on ${new Date(selectedRecordMeta.createdAt).toLocaleString()}` : ''}
                  </span>
                  <span>
                    Last Updated: <strong className="text-slate-700">{selectedRecordMeta.updatedBy || 'System'}</strong>
                    {selectedRecordMeta.updatedAt ? ` on ${new Date(selectedRecordMeta.updatedAt).toLocaleString()}` : ''}
                  </span>
                </div>
              )}

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to List
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData(initialFormData)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saving ? 'Saving...' : 'Save Configuration'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="p-4">
              {loadingAudit ? (
                <LoadingSpinner size="sm" message="Loading audit history..." />
              ) : auditLogs.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No audit trail entries recorded for this configuration yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {auditLogs.map((log) => (
                    <div key={log._id} className="p-3 text-xs flex items-start justify-between gap-4">
                      <div>
                        <span className="font-bold text-slate-800">{log.action}</span>
                        <p className="text-slate-600 mt-0.5">{log.description}</p>
                        <span className="text-[11px] text-slate-400">
                          By {log.actorName || 'System'} ({log.actorRole})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MasterWorkspace;
