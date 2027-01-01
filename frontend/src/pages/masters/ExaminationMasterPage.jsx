import React from 'react';
import { Award } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'exams',
    label: 'Exam Definitions',
    singularLabel: 'Exam',
    loadRefs: async () => {
      const res = await masterService.list('academic', 'sessions', { status: 'active', limit: 100 });
      return {
        sessions: (res.data?.records || []).map((s) => ({ value: s._id, label: s.name })),
      };
    },
    columns: [
      { key: 'name', label: 'Exam Name', render: (r) => <span className="font-bold text-slate-900">{r.name}</span> },
      { key: 'examType', label: 'Exam Type' },
      { key: 'academicSessionId.name', label: 'Session', render: (r) => r.academicSessionId?.name || '—' },
      { key: 'startDate', label: 'Start Date', render: (r) => (r.startDate ? new Date(r.startDate).toLocaleDateString() : '—') },
      { key: 'status', label: 'Exam Status' },
    ],
    mapRecordToForm: (r) => ({
      name: r.name || '',
      examType: r.examType || 'Mid-Term',
      academicSessionId: r.academicSessionId?._id || r.academicSessionId || '',
      startDate: toDateInput(r.startDate),
      endDate: toDateInput(r.endDate),
      status: r.status || 'Draft',
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Examination Configuration',
        fields: [
          { name: 'name', label: 'Exam Name', type: 'text', required: true, placeholder: 'e.g. Mid-Term Examination 2026' },
          {
            name: 'examType',
            label: 'Exam Type',
            type: 'select',
            required: true,
            defaultValue: 'Mid-Term',
            options: [
              { value: 'Unit Test', label: 'Unit Test' },
              { value: 'Quarterly', label: 'Quarterly' },
              { value: 'Mid-Term', label: 'Mid-Term' },
              { value: 'Final', label: 'Final' },
              { value: 'Practical', label: 'Practical' },
              { value: 'Mock Exam', label: 'Mock Exam' },
            ],
          },
          { name: 'academicSessionId', label: 'Academic Session', type: 'select', required: true, optionsKey: 'sessions' },
          { name: 'startDate', label: 'Start Date', type: 'date', required: true },
          { name: 'endDate', label: 'End Date', type: 'date', required: true },
          {
            name: 'status',
            label: 'Lifecycle Status',
            type: 'select',
            defaultValue: 'Draft',
            options: [
              { value: 'Draft', label: 'Draft' },
              { value: 'Scheduled', label: 'Scheduled' },
              { value: 'Ongoing', label: 'Ongoing' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Results Published', label: 'Results Published' },
            ],
          },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'exam_types',
    label: 'Exam Types',
    singularLabel: 'Exam Type',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Exam Type', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.weightagePct', label: 'Weightage %', render: (r) => `${r.config?.weightagePct ?? 100}%` },
    ],
    groups: [
      {
        title: 'Exam Type Settings',
        fields: [
          { name: 'code', label: 'Type Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. UT1, MID, FIN' },
          { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. Unit Test' },
          { path: 'config.weightagePct', label: 'Final Result Weightage (%)', type: 'number', min: 0, max: 100, defaultValue: 20 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'grading_systems',
    label: 'Grading System',
    singularLabel: 'Grade Band',
    columns: [
      { key: 'code', label: 'Grade', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Grade Label', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.minPct', label: 'Min %', render: (r) => `${r.config?.minPct ?? 0}%` },
      { key: 'config.maxPct', label: 'Max %', render: (r) => `${r.config?.maxPct ?? 100}%` },
      { key: 'config.gradePoint', label: 'Grade Point', render: (r) => r.config?.gradePoint ?? '—' },
    ],
    groups: [
      {
        title: 'Grade Scale Band',
        fields: [
          { name: 'code', label: 'Grade Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. A_PLUS' },
          { name: 'name', label: 'Display Grade', type: 'text', required: true, placeholder: 'e.g. A+ (Outstanding)' },
          { path: 'config.minPct', label: 'Minimum Percentage', type: 'number', min: 0, max: 100, required: true, defaultValue: 90 },
          { path: 'config.maxPct', label: 'Maximum Percentage', type: 'number', min: 0, max: 100, required: true, defaultValue: 100 },
          { path: 'config.gradePoint', label: 'Grade Point (GPA)', type: 'number', min: 0, max: 10, defaultValue: 10 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'marks_config',
    label: 'Marks & Assessment Settings',
    singularLabel: 'Marks Setting',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Configuration', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.passPercentage', label: 'Passing %', render: (r) => `${r.config?.passPercentage ?? 33}%` },
      { key: 'config.graceMarks', label: 'Max Grace Marks', render: (r) => r.config?.graceMarks ?? 0 },
    ],
    groups: [
      {
        title: 'Marks & Passing Rules',
        fields: [
          { name: 'code', label: 'Config Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. STD_PASS' },
          { name: 'name', label: 'Config Name', type: 'text', required: true, placeholder: 'e.g. Standard Passing Policy' },
          { path: 'config.passPercentage', label: 'Passing Percentage (%)', type: 'number', min: 1, max: 100, defaultValue: 33 },
          { path: 'config.graceMarks', label: 'Max Grace Marks Allowed', type: 'number', min: 0, max: 20, defaultValue: 0 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const ExaminationMasterPage = () => (
  <MasterWorkspace
    moduleKey="examination"
    title="Examination Master Configuration"
    subtitle="Manage Exam Definitions, Exam Types, Grading Systems, and Marks Configuration"
    icon={Award}
    entities={entities}
  />
);

export default ExaminationMasterPage;
