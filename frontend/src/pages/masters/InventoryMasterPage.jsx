import React from 'react';
import { Package } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';

const entities = [
  {
    key: 'assets',
    label: 'IT Assets',
    singularLabel: 'IT Asset',
    statusField: 'status',
    activeStatusValue: 'Available',
    columns: [
      { key: 'assetTag', label: 'Asset Tag', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.assetTag}</span> },
      { key: 'name', label: 'Asset Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'category', label: 'Category' },
      { key: 'serialNumber', label: 'Serial No.' },
      { key: 'status', label: 'Condition' },
    ],
    groups: [
      {
        title: 'Asset Configuration',
        fields: [
          { name: 'assetTag', label: 'Asset Tag', type: 'text', required: true, uppercase: true, placeholder: 'e.g. IT-PC-001' },
          { name: 'name', label: 'Asset Name', type: 'text', required: true, placeholder: 'e.g. Dell OptiPlex Desktop' },
          {
            name: 'category',
            label: 'Category',
            type: 'select',
            required: true,
            defaultValue: 'Desktop',
            options: [
              'Desktop',
              'Laptop',
              'Printer',
              'Projector',
              'Interactive Whiteboard',
              'Server',
              'Router/Switch',
              'Software License',
              'Audio/Visual',
              'Other',
            ].map((c) => ({ value: c, label: c })),
          },
          { name: 'serialNumber', label: 'Serial Number', type: 'text' },
          { name: 'purchasePrice', label: 'Purchase Price', type: 'number', min: 0 },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            defaultValue: 'Available',
            options: ['Available', 'Assigned', 'Under Repair', 'Damaged', 'Lost', 'Retired'].map((s) => ({
              value: s,
              label: s,
            })),
          },
        ],
      },
    ],
  },
  {
    key: 'supplies',
    label: 'Facility Supplies',
    singularLabel: 'Supply Item',
    supportsStatus: false,
    columns: [
      { key: 'itemName', label: 'Item Name', render: (r) => <span className="font-bold text-slate-900">{r.itemName}</span> },
      { key: 'category', label: 'Category' },
      { key: 'quantityInStock', label: 'In Stock' },
      { key: 'unit', label: 'Unit' },
      { key: 'minimumReorderLevel', label: 'Reorder Level' },
    ],
    groups: [
      {
        title: 'Facility Supply Item',
        fields: [
          { name: 'itemName', label: 'Item Name', type: 'text', required: true },
          {
            name: 'category',
            label: 'Category',
            type: 'select',
            required: true,
            defaultValue: 'Detergent',
            options: ['Detergent', 'Disinfectant', 'Broom/Mop', 'Paper Products', 'Protective Gear', 'Other'].map(
              (c) => ({ value: c, label: c })
            ),
          },
          { name: 'quantityInStock', label: 'Quantity in Stock', type: 'number', min: 0, defaultValue: 0 },
          { name: 'unit', label: 'Unit', type: 'text', defaultValue: 'Units' },
          { name: 'minimumReorderLevel', label: 'Min Reorder Level', type: 'number', min: 0, defaultValue: 10 },
          { name: 'supplier', label: 'Supplier Name', type: 'text' },
        ],
      },
    ],
  },
  {
    key: 'canteen_items',
    label: 'Canteen Stock Items',
    singularLabel: 'Canteen Item',
    statusField: 'isAvailable',
    columns: [
      { key: 'itemCode', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.itemCode}</span> },
      { key: 'name', label: 'Item Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'category', label: 'Category' },
      { key: 'price', label: 'Price', render: (r) => `₹${r.price ?? 0}` },
      { key: 'quantityInStock', label: 'Stock' },
    ],
    groups: [
      {
        title: 'Canteen Item Details',
        fields: [
          { name: 'itemCode', label: 'Item Code', type: 'text', required: true, uppercase: true },
          { name: 'name', label: 'Item Name', type: 'text', required: true },
          {
            name: 'category',
            label: 'Category',
            type: 'select',
            required: true,
            defaultValue: 'Snacks',
            options: ['Breakfast', 'Meals / Lunch', 'Snacks', 'Beverages', 'Bakery', 'Fruit / Healthy', 'Packaged'].map(
              (c) => ({ value: c, label: c })
            ),
          },
          { name: 'price', label: 'Selling Price', type: 'number', required: true, min: 0 },
          { name: 'quantityInStock', label: 'Stock Quantity', type: 'number', min: 0, defaultValue: 0 },
          { name: 'isAvailable', label: 'Available for Sale', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'units',
    label: 'Units & Vendors',
    singularLabel: 'Unit / Vendor',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.kind', label: 'Type', render: (r) => r.config?.kind || 'Unit' },
      { key: 'config.contact', label: 'Contact', render: (r) => r.config?.contact || '—' },
    ],
    groups: [
      {
        title: 'Unit / Vendor Configuration',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. PCS, KG, VND01' },
          { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. Pieces / Apex Suppliers' },
          {
            path: 'config.kind',
            label: 'Classification',
            type: 'select',
            defaultValue: 'Unit',
            options: [
              { value: 'Unit', label: 'Measurement Unit' },
              { value: 'Vendor', label: 'Vendor / Supplier' },
              { value: 'Store', label: 'Store / Warehouse' },
            ],
          },
          { path: 'config.contact', label: 'Contact / Phone (if Vendor)', type: 'text' },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const InventoryMasterPage = () => (
  <MasterWorkspace
    moduleKey="inventory"
    title="Inventory & Campus Assets Master"
    subtitle="Manage IT Assets, Facility Supplies, Canteen Items, Units, and Vendors"
    icon={Package}
    entities={entities}
  />
);

export default InventoryMasterPage;
