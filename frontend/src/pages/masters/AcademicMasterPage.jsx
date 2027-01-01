import React from 'react';
import { GraduationCap } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'sessions',
    label: 'Academic Sessions',
    singularLabel: 'Academic Session',
    columns: [
      { key: 'name', label: 'Session Name', render: (r) => <span className="font-bold text-slate-900">{r.name}</span> },
      { key: 'startDate', label: 'Start Date', render: (r) => (r.startDate ? new Date(r.startDate).toLocaleDateString() : '—') },
      { key: 'endDate', label: 'End Date', render: (r) => (r.endDate ? new Date(r.endDate).toLocaleDateString() : '—') },
      {
        key: 'status',
        label: 'Lifecycle',
        render: (r) => (
          <span className="capitalize font-semibold text-indigo-700">
            {r.status} {r.isCurrent ? '(Current)' : ''}
          </span>
        ),
      },
    ],
    mapRecordToForm: (r) => ({
      name: r.name || '',
      startDate: toDateInput(r.startDate),
      endDate: toDateInput(r.endDate),
      status: r.status || 'upcoming',
      isCurrent: Boolean(r.isCurrent),
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Session Details',
        fields: [
          { name: 'name', label: 'Session Name', type: 'text', required: true, placeholder: 'e.g. 2026-2027' },
          { name: 'startDate', label: 'Start Date', type: 'date', required: true },
          { name: 'endDate', label: 'End Date', type: 'date', required: true },
          {
            name: 'status',
            label: 'Lifecycle Status',
            type: 'select',
            defaultValue: 'upcoming',
            options: [
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'active', label: 'Active' },
              { value: 'completed', label: 'Completed' },
            ],
          },
          { name: 'isCurrent', label: 'Set as Current Operational Session', type: 'toggle', defaultValue: false },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'classes',
    label: 'Classes',
    singularLabel: 'Class',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Class Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'numericOrder', label: 'Order' },
      { key: 'stream', label: 'Stream' },
      { key: 'medium', label: 'Medium' },
    ],
    groups: [
      {
        title: 'Class Configuration',
        fields: [
          { name: 'name', label: 'Class Name', type: 'text', required: true, placeholder: 'e.g. Class 10' },
          { name: 'code', label: 'Class Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. C10' },
          { name: 'numericOrder', label: 'Numeric Order', type: 'number', required: true, min: 1, defaultValue: 1 },
          { name: 'stream', label: 'Stream (if applicable)', type: 'text', placeholder: 'e.g. Science / Commerce / General' },
          { name: 'medium', label: 'Medium of Instruction', type: 'text', defaultValue: 'English' },
          { name: 'building', label: 'Building / Wing', type: 'text', placeholder: 'e.g. Main Block' },
          { name: 'floorNumber', label: 'Floor Number', type: 'text', placeholder: 'e.g. 2nd Floor' },
          { name: 'roomNumber', label: 'Default Room No.', type: 'text' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'sections',
    label: 'Sections',
    singularLabel: 'Section',
    loadRefs: async () => {
      const res = await masterService.list('academic', 'classes', { status: 'active', limit: 200 });
      const classes = res.data?.records || [];
      return { classes: classes.map((c) => ({ value: c._id, label: `${c.name} (${c.code})` })) };
    },
    columns: [
      { key: 'name', label: 'Section', render: (r) => <span className="font-bold text-slate-900">{r.name}</span> },
      { key: 'classId.name', label: 'Class', render: (r) => r.classId?.name || '—' },
      { key: 'capacity', label: 'Max Capacity' },
      { key: 'roomNumber', label: 'Room No.' },
    ],
    mapRecordToForm: (r) => ({
      name: r.name || '',
      classId: r.classId?._id || r.classId || '',
      capacity: r.capacity ?? 40,
      roomNumber: r.roomNumber || '',
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Section Configuration',
        fields: [
          { name: 'classId', label: 'Class', type: 'select', required: true, optionsKey: 'classes' },
          { name: 'name', label: 'Section Name', type: 'text', required: true, uppercase: true, placeholder: 'e.g. A' },
          { name: 'capacity', label: 'Student Capacity', type: 'number', min: 1, defaultValue: 40 },
          { name: 'roomNumber', label: 'Room Number', type: 'text', placeholder: 'e.g. R-102' },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'subjects',
    label: 'Subjects',
    singularLabel: 'Subject',
    loadRefs: async () => {
      const res = await masterService.list('academic', 'classes', { status: 'active', limit: 200 });
      const classes = res.data?.records || [];
      return { classes: classes.map((c) => ({ value: c._id, label: `${c.name} (${c.code})` })) };
    },
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Subject Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'classId.name', label: 'Class', render: (r) => r.classId?.name || '—' },
      { key: 'type', label: 'Type' },
      { key: 'totalMarks', label: 'Max Marks' },
      { key: 'passMarks', label: 'Pass Marks' },
    ],
    mapRecordToForm: (r) => ({
      name: r.name || '',
      code: r.code || '',
      classId: r.classId?._id || r.classId || '',
      type: r.type || 'Core',
      totalMarks: r.totalMarks ?? 100,
      passMarks: r.passMarks ?? 40,
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Subject Configuration',
        fields: [
          { name: 'classId', label: 'Class', type: 'select', required: true, optionsKey: 'classes' },
          { name: 'name', label: 'Subject Name', type: 'text', required: true, placeholder: 'e.g. Mathematics' },
          { name: 'code', label: 'Subject Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. MTH-10' },
          {
            name: 'type',
            label: 'Subject Type',
            type: 'select',
            defaultValue: 'Core',
            options: [
              { value: 'Core', label: 'Core' },
              { value: 'Elective', label: 'Elective' },
              { value: 'Practical', label: 'Practical' },
              { value: 'Vocational', label: 'Vocational' },
              { value: 'Language', label: 'Language' },
            ],
          },
          { name: 'totalMarks', label: 'Total Marks', type: 'number', min: 1, defaultValue: 100 },
          { name: 'passMarks', label: 'Passing Marks', type: 'number', min: 1, defaultValue: 40 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'streams',
    label: 'Streams',
    singularLabel: 'Stream',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Stream Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Stream Configuration',
        fields: [
          { name: 'code', label: 'Stream Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. SCI' },
          { name: 'name', label: 'Stream Name', type: 'text', required: true, placeholder: 'e.g. Science (PCM/PCB)' },
          { name: 'sortOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'mediums',
    label: 'Mediums',
    singularLabel: 'Medium',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Medium', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Medium of Instruction',
        fields: [
          { name: 'code', label: 'Medium Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. ENG' },
          { name: 'name', label: 'Medium Name', type: 'text', required: true, placeholder: 'e.g. English' },
          { name: 'description', label: 'Notes', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const AcademicMasterPage = () => (
  <MasterWorkspace
    moduleKey="academic"
    title="Academic Master Configuration"
    subtitle="Centralized management for Academic Sessions, Classes, Sections, Subjects, Streams, and Mediums"
    icon={GraduationCap}
    entities={entities}
  />
);

export default AcademicMasterPage;
