import React from 'react';
import { Users } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'students',
    label: 'Students (Enroll / Manage)',
    singularLabel: 'Student',
    statusField: 'status',
    activeStatusValue: 'Active',
    loadRefs: async () => {
      const [clsRes, secRes, sessRes] = await Promise.all([
        masterService.list('academic', 'classes', { status: 'active', limit: 200 }),
        masterService.list('academic', 'sections', { status: 'active', limit: 200 }),
        masterService.list('academic', 'sessions', { status: 'active', limit: 100 }),
      ]);
      return {
        classes: (clsRes.data?.records || []).map((c) => ({ value: c._id, label: `${c.name} (${c.code})` })),
        sections: (secRes.data?.records || []).map((s) => ({
          value: s._id,
          label: `${s.classId?.name ? `${s.classId.name} - ` : ''}${s.name}`,
        })),
        sessions: (sessRes.data?.records || []).map((s) => ({ value: s._id, label: s.name })),
      };
    },
    columns: [
      { key: 'studentId', label: 'Student ID', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.studentId}</span> },
      {
        key: 'firstName',
        label: 'Student Name',
        render: (r) => (
          <div>
            <div className="font-semibold text-slate-900">{r.firstName} {r.lastName}</div>
            <div className="text-[11px] text-slate-400">Adm: {r.admissionNumber}</div>
          </div>
        ),
      },
      { key: 'classId.name', label: 'Class', render: (r) => r.classId?.name || '—' },
      { key: 'sectionId.name', label: 'Section', render: (r) => r.sectionId?.name || '—' },
      { key: 'rollNumber', label: 'Roll No.' },
    ],
    mapRecordToForm: (r) => ({
      firstName: r.firstName || '',
      lastName: r.lastName || '',
      dateOfBirth: toDateInput(r.dateOfBirth),
      gender: r.gender || 'Male',
      bloodGroup: r.bloodGroup || 'Unknown',
      classId: r.classId?._id || r.classId || '',
      sectionId: r.sectionId?._id || r.sectionId || '',
      academicSessionId: r.academicSessionId?._id || r.academicSessionId || '',
      rollNumber: r.rollNumber ?? 1,
      contact: {
        phone: r.contact?.phone || '',
        email: r.contact?.email || '',
      },
      status: r.status || 'Active',
    }),
    groups: [
      {
        title: 'Student Profile',
        fields: [
          { name: 'firstName', label: 'First Name', type: 'text', required: true },
          { name: 'lastName', label: 'Last Name', type: 'text', required: true },
          { name: 'dateOfBirth', label: 'Date of Birth', type: 'date', required: true },
          {
            name: 'gender',
            label: 'Gender',
            type: 'select',
            required: true,
            defaultValue: 'Male',
            options: ['Male', 'Female', 'Other'].map((g) => ({ value: g, label: g })),
          },
          {
            name: 'bloodGroup',
            label: 'Blood Group',
            type: 'select',
            defaultValue: 'Unknown',
            options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((b) => ({ value: b, label: b })),
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            defaultValue: 'Active',
            options: ['Active', 'Inactive', 'Transferred', 'Graduated', 'Expelled'].map((s) => ({ value: s, label: s })),
          },
        ],
      },
      {
        title: 'Academic Placement & Contact',
        fields: [
          { name: 'academicSessionId', label: 'Academic Session', type: 'select', optionsKey: 'sessions' },
          { name: 'classId', label: 'Class', type: 'select', required: true, optionsKey: 'classes' },
          { name: 'sectionId', label: 'Section', type: 'select', required: true, optionsKey: 'sections' },
          { name: 'rollNumber', label: 'Roll Number', type: 'number', required: true, min: 1, defaultValue: 1 },
          { path: 'contact.phone', label: 'Student / Contact Phone', type: 'tel' },
          { path: 'contact.email', label: 'Student Email', type: 'email' },
        ],
      },
      {
        title: 'Guardian Details (For New Enrollment)',
        fields: [
          { name: 'fatherName', label: 'Father / Guardian Name', type: 'text', placeholder: 'Required for new student' },
          { name: 'fatherPhone', label: 'Guardian Mobile No.', type: 'tel' },
          { name: 'fatherEmail', label: 'Guardian Email', type: 'email' },
        ],
      },
    ],
  },
  {
    key: 'student_categories',
    label: 'Student Categories',
    singularLabel: 'Student Category',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Category Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.feeConcessionPct', label: 'Default Concession %', render: (r) => `${r.config?.feeConcessionPct ?? 0}%` },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Category Details',
        fields: [
          { name: 'code', label: 'Category Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. GEN, RTE, SCH' },
          { name: 'name', label: 'Category Name', type: 'text', required: true, placeholder: 'e.g. General / RTE Quota' },
          { path: 'config.feeConcessionPct', label: 'Default Concession (%)', type: 'number', min: 0, max: 100, defaultValue: 0 },
          { name: 'description', label: 'Eligibility / Notes', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'student_types',
    label: 'Student Types',
    singularLabel: 'Student Type',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Student Type', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Student Type Configuration',
        fields: [
          { name: 'code', label: 'Type Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. DAY, HOSTEL' },
          { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. Day Scholar' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'houses',
    label: 'School Houses',
    singularLabel: 'House',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'House Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.color', label: 'House Color', render: (r) => r.config?.color || '—' },
      { key: 'config.motto', label: 'Motto', render: (r) => r.config?.motto || '—' },
    ],
    groups: [
      {
        title: 'House Details',
        fields: [
          { name: 'code', label: 'House Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. RED' },
          { name: 'name', label: 'House Name', type: 'text', required: true, placeholder: 'e.g. Aryabhatta / Red House' },
          { path: 'config.color', label: 'Color Tag', type: 'text', placeholder: 'e.g. Crimson Red' },
          { path: 'config.motto', label: 'House Motto', type: 'text', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'blood_groups',
    label: 'Blood Groups',
    singularLabel: 'Blood Group',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Blood Group', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
    ],
    groups: [
      {
        title: 'Blood Group',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. O_POS' },
          { name: 'name', label: 'Display Label', type: 'text', required: true, placeholder: 'e.g. O+' },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'admission_rules',
    label: 'Admission Configurations',
    singularLabel: 'Admission Rule',
    columns: [
      { key: 'code', label: 'Rule Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Rule Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.minAgeYears', label: 'Min Age', render: (r) => r.config?.minAgeYears ?? '—' },
      { key: 'config.idPrefix', label: 'ID Prefix', render: (r) => r.config?.idPrefix || 'STU' },
    ],
    groups: [
      {
        title: 'Admission & Enrollment Rules',
        fields: [
          { name: 'code', label: 'Rule Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. ADM_2026' },
          { name: 'name', label: 'Rule Title', type: 'text', required: true, placeholder: 'e.g. Primary Admission Policy' },
          { path: 'config.idPrefix', label: 'Student ID Prefix', type: 'text', defaultValue: 'STU' },
          { path: 'config.minAgeYears', label: 'Minimum Age (Years)', type: 'number', min: 2, max: 25 },
          { path: 'config.requireBirthCert', label: 'Birth Certificate Mandatory', type: 'toggle', defaultValue: true },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const StudentMasterPage = () => (
  <MasterWorkspace
    moduleKey="student"
    title="Student Master Configuration"
    subtitle="Configure Student Categories, Types, Houses, Blood Groups, and Admission Rules"
    icon={Users}
    entities={entities}
  />
);

export default StudentMasterPage;
