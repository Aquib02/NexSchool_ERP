import React from 'react';
import { Bus } from 'lucide-react';
import MasterWorkspace from '../../components/masters/MasterWorkspace.jsx';
import masterService from '../../services/masterService.js';

const toDateInput = (val) => (val ? new Date(val).toISOString().split('T')[0] : '');

const entities = [
  {
    key: 'vehicles',
    label: 'Vehicles & Drivers',
    singularLabel: 'Vehicle',
    statusField: 'status',
    activeStatusValue: 'Active',
    columns: [
      { key: 'vehicleNumber', label: 'Vehicle No.', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.vehicleNumber}</span> },
      { key: 'model', label: 'Model', render: (r) => <span className="font-semibold text-slate-900">{r.model}</span> },
      { key: 'seatingCapacity', label: 'Seats' },
      { key: 'driver.name', label: 'Driver', render: (r) => r.driver?.name || '—' },
      { key: 'driver.phone', label: 'Driver Phone', render: (r) => r.driver?.phone || '—' },
    ],
    mapRecordToForm: (r) => ({
      vehicleNumber: r.vehicleNumber || '',
      model: r.model || '',
      seatingCapacity: r.seatingCapacity ?? 40,
      driver: {
        name: r.driver?.name || '',
        phone: r.driver?.phone || '',
        licenseNumber: r.driver?.licenseNumber || '',
      },
      conductor: {
        name: r.conductor?.name || '',
        phone: r.conductor?.phone || '',
      },
      gpsDeviceId: r.gpsDeviceId || '',
      insuranceExpiry: toDateInput(r.insuranceExpiry),
      fitnessExpiry: toDateInput(r.fitnessExpiry),
      status: r.status || 'Active',
    }),
    groups: [
      {
        title: 'Vehicle Specification',
        fields: [
          { name: 'vehicleNumber', label: 'Registration No.', type: 'text', required: true, uppercase: true, placeholder: 'e.g. DL-1PC-4021' },
          { name: 'model', label: 'Vehicle Model', type: 'text', required: true, placeholder: 'e.g. Tata Starbus 42-Seater' },
          { name: 'seatingCapacity', label: 'Seating Capacity', type: 'number', required: true, min: 1, defaultValue: 40 },
          { name: 'gpsDeviceId', label: 'GPS Device ID', type: 'text', placeholder: 'Optional Telematics ID' },
          { name: 'insuranceExpiry', label: 'Insurance Expiry', type: 'date' },
          { name: 'fitnessExpiry', label: 'Fitness Expiry', type: 'date' },
          {
            name: 'status',
            label: 'Operational Status',
            type: 'select',
            defaultValue: 'Active',
            options: [
              { value: 'Active', label: 'Active' },
              { value: 'In Maintenance', label: 'In Maintenance' },
              { value: 'Decommissioned', label: 'Decommissioned' },
            ],
          },
        ],
      },
      {
        title: 'Driver & Conductor Details',
        fields: [
          { path: 'driver.name', label: 'Driver Name', type: 'text', required: true },
          { path: 'driver.phone', label: 'Driver Phone', type: 'tel', required: true },
          { path: 'driver.licenseNumber', label: 'Driver License No.', type: 'text' },
          { path: 'conductor.name', label: 'Conductor Name', type: 'text' },
          { path: 'conductor.phone', label: 'Conductor Phone', type: 'tel' },
        ],
      },
    ],
  },
  {
    key: 'routes',
    label: 'Routes & Stops',
    singularLabel: 'Route',
    loadRefs: async () => {
      const res = await masterService.list('transport', 'vehicles', { status: 'active', limit: 200 });
      return {
        vehicles: (res.data?.records || []).map((v) => ({
          value: v._id,
          label: `${v.vehicleNumber} — ${v.model}`,
        })),
      };
    },
    columns: [
      { key: 'routeName', label: 'Route Name', render: (r) => <span className="font-bold text-slate-900">{r.routeName}</span> },
      { key: 'startLocation', label: 'Origin' },
      { key: 'endLocation', label: 'Destination' },
      { key: 'vehicleId.vehicleNumber', label: 'Assigned Vehicle', render: (r) => r.vehicleId?.vehicleNumber || 'Unassigned' },
      { key: 'stops', label: 'Stops', render: (r) => r.stops?.length || 0 },
    ],
    mapRecordToForm: (r) => ({
      routeName: r.routeName || '',
      vehicleId: r.vehicleId?._id || r.vehicleId || '',
      startLocation: r.startLocation || '',
      endLocation: r.endLocation || '',
      isActive: r.isActive !== false,
    }),
    groups: [
      {
        title: 'Route Configuration',
        fields: [
          { name: 'routeName', label: 'Route Name', type: 'text', required: true, placeholder: 'e.g. Route R-01 (North Campus)' },
          { name: 'vehicleId', label: 'Assigned Vehicle', type: 'select', optionsKey: 'vehicles' },
          { name: 'startLocation', label: 'Start Location', type: 'text', required: true },
          { name: 'endLocation', label: 'End Location', type: 'text', required: true, defaultValue: 'School Campus' },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
  {
    key: 'vehicle_types',
    label: 'Vehicle & Transport Types',
    singularLabel: 'Vehicle Type',
    columns: [
      { key: 'code', label: 'Code', render: (r) => <span className="font-mono font-bold text-indigo-600">{r.code}</span> },
      { key: 'name', label: 'Transport Type', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { key: 'config.baseFare', label: 'Base Monthly Fare', render: (r) => `₹${r.config?.baseFare ?? 0}` },
    ],
    groups: [
      {
        title: 'Transport Type Settings',
        fields: [
          { name: 'code', label: 'Code', type: 'text', required: true, uppercase: true, placeholder: 'e.g. AC_BUS, VAN' },
          { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. AC School Bus' },
          { path: 'config.baseFare', label: 'Default Monthly Fare', type: 'number', min: 0, defaultValue: 1500 },
          { name: 'isActive', label: 'Active Status', type: 'toggle', defaultValue: true },
        ],
      },
    ],
  },
];

export const TransportMasterPage = () => (
  <MasterWorkspace
    moduleKey="transport"
    title="Transport Master Configuration"
    subtitle="Manage Fleet Vehicles, Drivers, Routes, and Transport Fee Types"
    icon={Bus}
    entities={entities}
  />
);

export default TransportMasterPage;
