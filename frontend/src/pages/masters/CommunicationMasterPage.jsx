import React from 'react';
import { MessageSquare } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';

const entities = [
  {
    key: 'notice_categories',
    label: 'Notice & Circular Categories',
    singularLabel: 'Notice Category',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Category Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.defaultPriority', label: 'Priority', render: (r) => r.config?.defaultPriority || 'Normal' },
    ],
    groups: [
      {
        title: 'Circular Category',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. ACAD, EMG, HOL' },
          { name: 'name', label: 'Category Name', type: 'text', required: true, placeholder: 'e.g. Academic Circular' },
          {
            path: 'config.defaultPriority',
            label: 'Default Priority',
            type: 'select',
            defaultValue: 'Normal',
            options: [
              { value: 'Normal', label: 'Normal' },
              { value: 'High', label: 'High / Pinned' },
              { value: 'Emergency', label: 'Emergency Alert' },
            ],
          },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'communication_rules',
    label: 'Channel & PTM Settings',
    singularLabel: 'Channel Rule',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Setting Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.inApp', label: 'In-App', render: (r) => (r.config?.inApp !== false ? 'ON' : 'OFF') },
      { key: 'config.email', label: 'Email', render: (r) => (r.config?.email ? 'ON' : 'OFF') },
    ],
    groups: [
      {
        title: 'Notification & PTM Policy',
        fields: [
          { name: 'code', label: 'Rule Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. NOTIF_DEF' },
          { name: 'name', label: 'Rule Name', type: 'text', required: true, placeholder: 'e.g. Default Broadcast Channels' },
          { path: 'config.inApp', label: 'Enable In-App Notifications', type: 'toggle', defaultValue: true },
          { path: 'config.email', label: 'Enable Email Alerts', type: 'toggle', defaultValue: false },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const CommunicationMasterPage = () => (
  <MasterWorkspace
    moduleKey="communication"
    title="Communication Master Configuration"
    subtitle="Configure Circular Categories, Broadcast Channels, and PTM Policies"
    icon={MessageSquare}
    entities={entities}
  />
);

export default CommunicationMasterPage;
