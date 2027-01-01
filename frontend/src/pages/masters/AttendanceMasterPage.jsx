import React from 'react';
import { CalendarCheck } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';

const entities = [
  {
    key: 'attendance_statuses',
    label: 'Attendance Statuses',
    singularLabel: 'Attendance Status',
    columns: [
      { key: 'code', label: 'Short Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Status Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.countsAsPresent', label: 'Counts Present', render: (r) => (r.config?.countsAsPresent ? 'Yes' : 'No') },
      { key: 'config.weight', label: 'Day Weight', render: (r) => r.config?.weight ?? 1 },
    ],
    groups: [
      {
        title: 'Status Definition',
        fields: [
          { name: 'code', label: 'Short Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. P, A, L, HD' },
          { name: 'name', label: 'Status Label', type: 'text', required: true, placeholder: 'e.g. Present / Half-Day' },
          { path: 'config.weight', label: 'Attendance Weight (0 to 1)', type: 'number', min: 0, max: 1, defaultValue: 1 },
          { path: 'config.countsAsPresent', label: 'Counts Toward Attendance %', type: 'toggle', defaultValue: true },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'attendance_types',
    label: 'Attendance Types',
    singularLabel: 'Attendance Type',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Type Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Attendance Mode',
        fields: [
          { name: 'code', label: 'Type Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. DAILY, PERIOD' },
          { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. Daily Morning Roll Call' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'attendance_rules',
    label: 'Attendance Rules',
    singularLabel: 'Attendance Rule',
    columns: [
      { key: 'code', label: 'Rule Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Rule Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.minRequiredPct', label: 'Min % Required', render: (r) => `${r.config?.minRequiredPct ?? 75}%` },
      { key: 'config.lateCutoffTime', label: 'Late Cutoff', render: (r) => r.config?.lateCutoffTime || '08:30 AM' },
    ],
    groups: [
      {
        title: 'Threshold & Cutoff Rules',
        fields: [
          { name: 'code', label: 'Rule Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. STD_ATT' },
          { name: 'name', label: 'Rule Name', type: 'text', required: true, placeholder: 'e.g. Student Attendance Policy' },
          { path: 'config.minRequiredPct', label: 'Minimum Required (%)', type: 'number', min: 0, max: 100, defaultValue: 75 },
          { path: 'config.lateCutoffTime', label: 'Late Cutoff Time', type: 'text', placeholder: 'e.g. 08:30 AM' },
          { path: 'config.notifyParentOnAbsent', label: 'Auto-Notify Parent on Absence', type: 'toggle', defaultValue: true },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'holidays',
    label: 'Holiday Calendar',
    singularLabel: 'Holiday',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Holiday Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.holidayDate', label: 'Date', render: (r) => r.config?.holidayDate || '—' },
      { key: 'config.holidayType', label: 'Type', render: (r) => r.config?.holidayType || 'Gazetted' },
    ],
    groups: [
      {
        title: 'Holiday Details',
        fields: [
          { name: 'code', label: 'Holiday Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. HOL_REP_26' },
          { name: 'name', label: 'Holiday Name', type: 'text', required: true, placeholder: 'e.g. Republic Day' },
          { path: 'config.holidayDate', label: 'Holiday Date', type: 'date', required: true },
          {
            path: 'config.holidayType',
            label: 'Holiday Type',
            type: 'select',
            defaultValue: 'Gazetted',
            options: [
              { value: 'Gazetted', label: 'Gazetted / National' },
              { value: 'Academic', label: 'Academic Break / Vacation' },
              { value: 'Restricted', label: 'Restricted / Optional' },
            ],
          },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const AttendanceMasterPage = () => (
  <MasterWorkspace
    moduleKey="attendance"
    title="Attendance Master Configuration"
    subtitle="Configure Attendance Statuses, Types, Cutoff Rules, and School Holiday Calendar"
    icon={CalendarCheck}
    entities={entities}
  />
);

export default AttendanceMasterPage;
