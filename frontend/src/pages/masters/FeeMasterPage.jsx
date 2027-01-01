import React from 'react';
import { CreditCard } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'structures',
    label: 'Fee Structures',
    singularLabel: 'Fee Structure',
    loadRefs: async () => {
      const [sessRes, clsRes] = await Promise.all([
        masterService.list('academic', 'sessions', { status: 'active', limit: 100 }),
        masterService.list('academic', 'classes', { status: 'active', limit: 200 }),
      ]);
      return {
        sessions: (sessRes.data?.records || []).map((s) => ({ value: s._id, label: s.name })),
        classes: (clsRes.data?.records || []).map((c) => ({ value: c._id, label: `${c.name} (${c.code})` })),
      };
    },
    columns: [
      { key: 'name', label: 'Structure Name', render: (r) => <span className="font-bold text-slate-900">{r.name}</span> },
      { key: 'academicSessionId.name', label: 'Session', render: (r) => r.academicSessionId?.name || '—' },
      { key: 'classId.name', label: 'Class', render: (r) => r.classId?.name || '—' },
      { key: 'totalAmount', label: 'Total Amount', render: (r) => `₹${r.totalAmount ?? 0}` },
      { key: 'dueDate', label: 'Due Date', render: (r) => (r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '—') },
    ],
    mapRecordToForm: (r) => ({
      name: r.name || '',
      academicSessionId: r.academicSessionId?._id || r.academicSessionId || '',
      classId: r.classId?._id || r.classId || '',
      totalAmount: r.totalAmount ?? 0,
      dueDate: toDateInput(r.dueDate),
      lateFinePerDay: r.lateFinePerDay ?? 0,
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Fee Structure Configuration',
        fields: [
          { name: 'name', label: 'Structure Name', type: 'text', required: true, placeholder: 'e.g. Grade 10 Annual Tuition 2026' },
          { name: 'academicSessionId', label: 'Academic Session', type: 'select', required: true, optionsKey: 'sessions' },
          { name: 'classId', label: 'Class', type: 'select', required: true, optionsKey: 'classes' },
          { name: 'totalAmount', label: 'Total Fee Amount', type: 'number', required: true, min: 0 },
          { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
          { name: 'lateFinePerDay', label: 'Late Fine Per Day', type: 'number', min: 0, defaultValue: 0 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'fee_heads',
    label: 'Fee Heads',
    singularLabel: 'Fee Head',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Fee Head', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.frequency', label: 'Frequency', render: (r) => r.config?.frequency || 'Monthly' },
      { key: 'config.refundable', label: 'Refundable', render: (r) => (r.config?.refundable ? 'Yes' : 'No') },
    ],
    groups: [
      {
        title: 'Fee Head Configuration',
        fields: [
          { name: 'code', label: 'Head Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. TUI, LAB, LIB' },
          { name: 'name', label: 'Head Name', type: 'text', required: true, placeholder: 'e.g. Tuition Fee' },
          {
            path: 'config.frequency',
            label: 'Billing Frequency',
            type: 'select',
            defaultValue: 'Monthly',
            options: [
              { value: 'One-Time', label: 'One-Time' },
              { value: 'Monthly', label: 'Monthly' },
              { value: 'Quarterly', label: 'Quarterly' },
              { value: 'Half-Yearly', label: 'Half-Yearly' },
              { value: 'Annually', label: 'Annually' },
            ],
          },
          { path: 'config.refundable', label: 'Refundable Security Deposit', type: 'toggle', defaultValue: false },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'payment_modes',
    label: 'Payment Modes',
    singularLabel: 'Payment Mode',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Payment Mode', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.requiresReference', label: 'Ref No. Required', render: (r) => (r.config?.requiresReference ? 'Yes' : 'No') },
    ],
    groups: [
      {
        title: 'Payment Mode Setup',
        fields: [
          { name: 'code', label: 'Mode Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. UPI, CASH, NEFT' },
          { name: 'name', label: 'Mode Name', type: 'text', required: true, placeholder: 'e.g. UPI / QR Payment' },
          { path: 'config.requiresReference', label: 'Require Transaction Ref #', type: 'toggle', defaultValue: true },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'concessions',
    label: 'Concessions & Discounts',
    singularLabel: 'Concession',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Concession Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.type', label: 'Type', render: (r) => r.config?.type || 'Percentage' },
      { key: 'config.value', label: 'Value', render: (r) => r.config?.value ?? 0 },
    ],
    groups: [
      {
        title: 'Concession Rule',
        fields: [
          { name: 'code', label: 'Concession Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. SIBLING10' },
          { name: 'name', label: 'Concession Name', type: 'text', required: true, placeholder: 'e.g. Sibling Discount' },
          {
            path: 'config.type',
            label: 'Discount Type',
            type: 'select',
            defaultValue: 'Percentage',
            options: [
              { value: 'Percentage', label: 'Percentage (%)' },
              { value: 'Flat', label: 'Flat Amount' },
            ],
          },
          { path: 'config.value', label: 'Discount Value', type: 'number', min: 0, required: true, defaultValue: 10 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'fine_rules',
    label: 'Fine Configuration',
    singularLabel: 'Fine Rule',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Rule Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.graceDays', label: 'Grace Days', render: (r) => r.config?.graceDays ?? 0 },
      { key: 'config.amountPerDay', label: 'Fine / Day', render: (r) => `₹${r.config?.amountPerDay ?? 0}` },
    ],
    groups: [
      {
        title: 'Late Fee Fine Rule',
        fields: [
          { name: 'code', label: 'Rule Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. LATE_STD' },
          { name: 'name', label: 'Rule Name', type: 'text', required: true, placeholder: 'e.g. Standard Late Fee' },
          { path: 'config.graceDays', label: 'Grace Period (Days)', type: 'number', min: 0, defaultValue: 5 },
          { path: 'config.amountPerDay', label: 'Fine Per Day', type: 'number', min: 0, defaultValue: 20 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const FeeMasterPage = () => (
  <MasterWorkspace
    moduleKey="fee"
    title="Fee & Finance Master Configuration"
    subtitle="Configure Fee Structures, Fee Heads, Payment Modes, Concessions, and Late Fine Rules"
    icon={CreditCard}
    entities={entities}
  />
);

export default FeeMasterPage;
