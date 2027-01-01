import React from 'react';
import { BookOpen } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';

const entities = [
  {
    key: 'books',
    label: 'Book Catalog Master',
    singularLabel: 'Book',
    columns: [
      { key: 'isbn', label: 'ISBN', render: (r) => <span className="font-mono text-indigo-600 font-semibold">{r.isbn || '—'}</span> },
      { key: 'title', label: 'Book Title', render: (r) => <span className="font-bold text-slate-900">{r.title}</span> },
      { key: 'author', label: 'Author' },
      { key: 'category', label: 'Category' },
      { key: 'availableCopies', label: 'Available / Total', render: (r) => `${r.availableCopies ?? 0} / ${r.totalCopies ?? 0}` },
    ],
    groups: [
      {
        title: 'Book Metadata',
        fields: [
          { name: 'title', label: 'Book Title', type: 'text', required: true },
          { name: 'author', label: 'Author', type: 'text', required: true },
          { name: 'category', label: 'Category', type: 'text', required: true, placeholder: 'e.g. Science, Fiction, Reference' },
          { name: 'isbn', label: 'ISBN', type: 'text', uppercase: true },
          { name: 'publisher', label: 'Publisher', type: 'text' },
          { name: 'edition', label: 'Edition', type: 'text' },
          { name: 'totalCopies', label: 'Total Copies', type: 'number', required: true, min: 0, defaultValue: 1 },
          { name: 'availableCopies', label: 'Available Copies', type: 'number', required: true, min: 0, defaultValue: 1 },
          { name: 'price', label: 'Unit Price', type: 'number', min: 0, defaultValue: 0 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'book_categories',
    label: 'Book Categories',
    singularLabel: 'Book Category',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Category Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'description', label: 'Description' },
    ],
    groups: [
      {
        title: 'Category Configuration',
        fields: [
          { name: 'code', label: 'Category Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. SCI, LIT, REF' },
          { name: 'name', label: 'Category Name', type: 'text', required: true, placeholder: 'e.g. Science & Technology' },
          { name: 'description', label: 'Description', type: 'textarea', colSpan: 2 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'publishers',
    label: 'Publishers & Authors',
    singularLabel: 'Publisher',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Publisher / Author', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.type', label: 'Role', render: (r) => r.config?.type || 'Publisher' },
    ],
    groups: [
      {
        title: 'Publisher / Author Details',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. NCERT, OUP' },
          { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. NCERT Publications' },
          {
            path: 'config.type',
            label: 'Entity Role',
            type: 'select',
            defaultValue: 'Publisher',
            options: [
              { value: 'Publisher', label: 'Publisher' },
              { value: 'Author', label: 'Author' },
            ],
          },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'languages',
    label: 'Languages',
    singularLabel: 'Language',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Language', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
    ],
    groups: [
      {
        title: 'Language Setup',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. EN, HI, FR' },
          { name: 'name', label: 'Language Name', type: 'text', required: true, placeholder: 'e.g. English' },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'library_rules',
    label: 'Library Rules',
    singularLabel: 'Library Rule',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Rule Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.maxBooks', label: 'Max Books', render: (r) => r.config?.maxBooks ?? 3 },
      { key: 'config.issueDays', label: 'Issue Days', render: (r) => r.config?.issueDays ?? 14 },
      { key: 'config.finePerDay', label: 'Fine / Day', render: (r) => `₹${r.config?.finePerDay ?? 5}` },
    ],
    groups: [
      {
        title: 'Circulation & Fine Policy',
        fields: [
          { name: 'code', label: 'Rule Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. STU_CIRC' },
          { name: 'name', label: 'Policy Name', type: 'text', required: true, placeholder: 'e.g. Student Borrowing Policy' },
          { path: 'config.maxBooks', label: 'Max Books Allowed', type: 'number', min: 1, defaultValue: 3 },
          { path: 'config.issueDays', label: 'Issue Duration (Days)', type: 'number', min: 1, defaultValue: 14 },
          { path: 'config.finePerDay', label: 'Overdue Fine Per Day', type: 'number', min: 0, defaultValue: 5 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const LibraryMasterPage = () => (
  <MasterWorkspace
    moduleKey="library"
    title="Library Master Configuration"
    subtitle="Manage Book Catalog, Categories, Publishers, Authors, Languages, and Circulation Rules"
    icon={BookOpen}
    entities={entities}
  />
);

export default LibraryMasterPage;
