import React from 'react';
import { Link } from 'react-router-dom';
import { UserCheck, ShieldCheck } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'employees',
    label: 'Staff & Faculty (Hire / Manage)',
    singularLabel: 'Employee',
    statusField: 'status',
    activeStatusValue: 'Active',
    loadRefs: async () => {
      const [deptRes, desigRes] = await Promise.all([
        masterService.list('staff', 'departments', { status: 'active', limit: 200 }),
        masterService.list('staff', 'designations', { status: 'active', limit: 200 }),
      ]);
      return {
        departments: (deptRes.data?.records || []).map((d) => ({ value: d._id, label: `${d.name} (${d.code})` })),
        designations: (desigRes.data?.records || []).map((d) => ({ value: d._id, label: `${d.title} (${d.code})` })),
      };
    },
    columns: [
      { key: 'employeeId', label: 'Emp ID', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.employeeId}</span> },
      {
        key: 'firstName',
        label: 'Name & Contact',
        render: (r) => (
          <div>
            <div className="font-semibold text-slate-900">{r.firstName} {r.lastName}</div>
            <div className="text-[11px] text-slate-400">{r.email} • {r.phone}</div>
          </div>
        ),
      },
      { key: 'departmentId.name', label: 'Department', render: (r) => r.departmentId?.name || '—' },
      { key: 'designationId.title', label: 'Designation', render: (r) => r.designationId?.title || '—' },
      {
        key: 'userId',
        label: 'Access Control',
        render: (r) =>
          r.userId?._id ? (
            <Link
              to={`/access-control?userId=${r.userId._id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md"
            >
              <ShieldCheck className="w-3 h-3" />
              {r.userId.useCustomAccess ? 'Custom Access' : 'Set Access'}
            </Link>
          ) : (
            <span className="text-[11px] text-slate-400">No Login</span>
          ),
      },
    ],
    mapRecordToForm: (r) => ({
      firstName: r.firstName || '',
      lastName: r.lastName || '',
      email: r.email || '',
      phone: r.phone || '',
      gender: r.gender || 'Male',
      age: r.age ?? '',
      dateOfBirth: toDateInput(r.dateOfBirth),
      departmentId: r.departmentId?._id || r.departmentId || '',
      designationId: r.designationId?._id || r.designationId || '',
      basicSalary: r.salaryStructure?.basicSalary ?? 3500,
      employmentType: r.employmentType || 'Full-Time',
      status: r.status || 'Active',
      qualification: r.qualification || '',
      experienceYears: r.experienceYears ?? 0,
    }),
    groups: [
      {
        title: 'Personal Information',
        fields: [
          { name: 'firstName', label: 'First Name', type: 'text', required: true },
          { name: 'lastName', label: 'Last Name', type: 'text', required: true },
          { name: 'email', label: 'Work Email', type: 'email', required: true },
          { name: 'phone', label: 'Mobile / Phone', type: 'tel', required: true },
          {
            name: 'gender',
            label: 'Gender',
            type: 'select',
            required: true,
            defaultValue: 'Male',
            options: [
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' },
            ],
          },
          { name: 'age', label: 'Age (Years)', type: 'number', min: 18, max: 100 },
          { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
        ],
      },
      {
        title: 'Role, Designation & Compensation',
        fields: [
          { name: 'departmentId', label: 'Department', type: 'select', required: true, optionsKey: 'departments' },
          { name: 'designationId', label: 'Designation', type: 'select', required: true, optionsKey: 'designations' },
          { name: 'basicSalary', label: 'Basic Salary', type: 'number', min: 0, defaultValue: 3500 },
          {
            name: 'employmentType',
            label: 'Employment Type',
            type: 'select',
            defaultValue: 'Full-Time',
            options: ['Full-Time', 'Part-Time', 'Contract', 'Probation'].map((t) => ({ value: t, label: t })),
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            defaultValue: 'Active',
            options: ['Active', 'On Leave', 'Suspended', 'Terminated', 'Resigned'].map((s) => ({ value: s, label: s })),
          },
          { name: 'qualification', label: 'Qualification', type: 'text' },
          { name: 'experienceYears', label: 'Experience (Years)', type: 'number', min: 0, defaultValue: 0 },
        ],
      },
      {
        title: 'CRM Login Account (For New Hire)',
        fields: [
          { name: 'customUsername', label: 'Custom Username (Optional)', type: 'text', placeholder: 'Auto-generated if blank' },
          { name: 'customPassword', label: 'Custom Password (Optional)', type: 'text', placeholder: 'Default: FirstName@12345' },
        ],
      },
    ],
  },
  {
    key: 'departments',
    label: 'Departments',
    singularLabel: 'Department',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Department Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Department Details',
        fields: [
          { name: 'code', label: 'Department Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. ACAD, FIN, HR' },
          { name: 'name', label: 'Department Name', type: 'text', required: true, placeholder: 'e.g. Academics & Teaching' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'designations',
    label: 'Designations',
    singularLabel: 'Designation',
    loadRefs: async () => {
      const res = await masterService.list('staff', 'departments', { status: 'active', limit: 200 });
      const depts = res.data?.records || [];
      return { departments: depts.map((d) => ({ value: d._id, label: `${d.name} (${d.code})` })) };
    },
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'title', label: 'Designation Title', render: (r) => <span className="font-semibold text-slate-900">{r.title}</span> },
      { key: 'departmentId.name', label: 'Department', render: (r) => r.departmentId?.name || '—' },
      { key: 'description', label: 'Description' },
    ],
    mapRecordToForm: (r) => ({
      title: r.title || '',
      code: r.code || '',
      departmentId: r.departmentId?._id || r.departmentId || '',
      description: r.description || '',
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Designation Configuration',
        fields: [
          { name: 'departmentId', label: 'Department', type: 'select', required: true, optionsKey: 'departments' },
          { name: 'title', label: 'Designation Title', type: 'text', required: true, placeholder: 'e.g. Senior Mathematics Teacher' },
          { name: 'code', label: 'Designation Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. SMT' },
          { name: 'description', label: 'Role Responsibilities', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'employee_types',
    label: 'Employee Types',
    singularLabel: 'Employee Type',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Employment Type', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.probationDays', label: 'Probation (Days)', render: (r) => r.config?.probationDays ?? 0 },
    ],
    groups: [
      {
        title: 'Employment Type Rules',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. FT, PT, CONTRACT' },
          { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. Full-Time Permanent' },
          { path: 'config.probationDays', label: 'Probation Period (Days)', type: 'number', min: 0, defaultValue: 90 },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'staff_categories',
    label: 'Staff Categories',
    singularLabel: 'Staff Category',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Category', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Staff Category',
        fields: [
          { name: 'code', label: 'Category Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. TEACH, NON_TEACH' },
          { name: 'name', label: 'Category Name', type: 'text', required: true, placeholder: 'e.g. Teaching Faculty' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'leave_rules',
    label: 'Leave Policies',
    singularLabel: 'Leave Policy',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Leave Type', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.annualQuota', label: 'Annual Quota', render: (r) => `${r.config?.annualQuota ?? 12} days` },
      { key: 'config.carryForward', label: 'Carry Forward', render: (r) => (r.config?.carryForward ? 'Yes' : 'No') },
    ],
    groups: [
      {
        title: 'Leave Quota Configuration',
        fields: [
          { name: 'code', label: 'Leave Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. CL, SL, EL' },
          { name: 'name', label: 'Leave Name', type: 'text', required: true, placeholder: 'e.g. Casual Leave' },
          { path: 'config.annualQuota', label: 'Annual Quota (Days)', type: 'number', min: 0, defaultValue: 12 },
          { path: 'config.carryForward', label: 'Allow Carry Forward', type: 'toggle', defaultValue: false },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const StaffMasterPage = () => (
  <MasterWorkspace
    moduleKey="staff"
    title="Staff & HR Master Configuration"
    subtitle="Manage Departments, Designations, Employee Types, Staff Categories, and Leave Policies"
    icon={UserCheck}
    entities={entities}
  />
);

export default StaffMasterPage;
