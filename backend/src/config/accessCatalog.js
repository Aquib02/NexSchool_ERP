/**
 * Centralized ERP Module, Sub-Module & Action Permission Catalog
 * Used for Employee-Wise Access Control and backend enforcement.
 */

export const STANDARD_ACTIONS = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Add' },
  { key: 'update', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Approve' },
  { key: 'import', label: 'Import' },
  { key: 'export', label: 'Export' },
  { key: 'configure', label: 'Configure' },
];

export const ERP_MODULES = [
  {
    key: 'academic',
    label: 'Academic',
    resource: 'academics',
    description: 'Academic Sessions, Classes, Sections, Subjects, Timetable & Streams',
    subModules: [
      { key: 'sessions', label: 'Academic Sessions' },
      { key: 'classes', label: 'Classes & Sections' },
      { key: 'subjects', label: 'Subjects & Syllabus' },
      { key: 'timetable', label: 'Class Timetable' },
      { key: 'master', label: 'Academic Master' },
    ],
  },
  {
    key: 'student',
    label: 'Student',
    resource: 'students',
    description: 'Student Directory, Admissions, Profiles, Promotions & Documents',
    subModules: [
      { key: 'list', label: 'Student List' },
      { key: 'admission', label: 'Student Admission' },
      { key: 'profile', label: 'Student Profile' },
      { key: 'promotion', label: 'Student Promotion' },
      { key: 'documents', label: 'Student Documents' },
      { key: 'reports', label: 'Student Reports' },
    ],
  },
  {
    key: 'staff',
    label: 'Staff / HR',
    resource: 'staff',
    description: 'Employee Directory, Departments, Designations, Leaves & Payroll',
    subModules: [
      { key: 'directory', label: 'Employee Directory' },
      { key: 'departments', label: 'Departments & Designations' },
      { key: 'leaves', label: 'Staff Leaves' },
      { key: 'payroll', label: 'Monthly Payroll' },
      { key: 'master', label: 'Staff Master' },
    ],
  },
  {
    key: 'fee',
    label: 'Fee & Finance',
    resource: 'fees',
    description: 'Fee Structures, Fee Heads, Invoices, Collections, Concessions & Expenses',
    subModules: [
      { key: 'collections', label: 'Fee Collections' },
      { key: 'structures', label: 'Fee Structures' },
      { key: 'invoices', label: 'Invoices & Receipts' },
      { key: 'expenses', label: 'Expenses' },
      { key: 'master', label: 'Fee Master' },
    ],
  },
  {
    key: 'examination',
    label: 'Examination',
    resource: 'exams',
    description: 'Exam Schedules, Marks Entry, Grading Systems & Report Cards',
    subModules: [
      { key: 'schedules', label: 'Exam Schedules' },
      { key: 'marks', label: 'Marks Entry' },
      { key: 'report_cards', label: 'Report Cards' },
      { key: 'master', label: 'Examination Master' },
    ],
  },
  {
    key: 'attendance',
    label: 'Attendance',
    resource: 'attendance',
    description: 'Daily Attendance Registers, Rules, Statuses & Holiday Calendar',
    subModules: [
      { key: 'register', label: 'Attendance Register' },
      { key: 'reports', label: 'Attendance Reports' },
      { key: 'master', label: 'Attendance Master' },
    ],
  },
  {
    key: 'transport',
    label: 'Transport & Fleet',
    resource: 'transport',
    description: 'Vehicles, Routes, Stops, Drivers, Allocations & Live GPS Tracking',
    subModules: [
      { key: 'vehicles', label: 'Vehicles & Drivers' },
      { key: 'routes', label: 'Routes & Stops' },
      { key: 'allocations', label: 'Student Allocations' },
      { key: 'tracking', label: 'Live GPS Tracking' },
      { key: 'master', label: 'Transport Master' },
    ],
  },
  {
    key: 'library',
    label: 'Library',
    resource: 'library',
    description: 'Book Catalog, Issue/Return Circulation, Categories & Fine Rules',
    subModules: [
      { key: 'catalog', label: 'Book Catalog' },
      { key: 'circulation', label: 'Issue & Return' },
      { key: 'master', label: 'Library Master' },
    ],
  },
  {
    key: 'inventory',
    label: 'Inventory & Campus Ops',
    resource: 'it',
    description: 'IT Assets, Facility Supplies, Medical Inventory & Canteen Stock',
    subModules: [
      { key: 'assets', label: 'IT Assets' },
      { key: 'supplies', label: 'Facility Supplies' },
      { key: 'medical', label: 'Medical Inventory' },
      { key: 'canteen', label: 'Canteen Items' },
      { key: 'master', label: 'Inventory Master' },
    ],
  },
  {
    key: 'communication',
    label: 'Communication & Notices',
    resource: 'communication',
    description: 'Campus Circulars, Broadcasts, PTM Slots & Notification Channels',
    subModules: [
      { key: 'notices', label: 'Campus Circulars' },
      { key: 'ptm', label: 'PTM Scheduling' },
      { key: 'broadcasts', label: 'Broadcasts' },
      { key: 'master', label: 'Communication Master' },
    ],
  },
  {
    key: 'lms',
    label: 'LMS & E-Learning',
    resource: 'lms',
    description: 'Homework, Study Materials, Quizzes & Student Submissions',
    subModules: [
      { key: 'homework', label: 'Homework & Assignments' },
      { key: 'materials', label: 'Study Materials' },
      { key: 'quizzes', label: 'Online Quizzes' },
    ],
  },
  {
    key: 'certificates',
    label: 'Certificates & ID Cards',
    resource: 'certificates',
    description: 'Bonafide, TC, Character Certificates & Bulk ID Cards',
    subModules: [
      { key: 'generate', label: 'Generate Certificates' },
      { key: 'id_cards', label: 'ID Cards' },
    ],
  },
];

// Map permission resource prefixes to module keys for automatic backend module ON/OFF enforcement
export const RESOURCE_TO_MODULE = {
  academics: 'academic',
  classes: 'academic',
  sections: 'academic',
  subjects: 'academic',
  sessions: 'academic',
  students: 'student',
  admissions: 'student',
  parents: 'student',
  staff: 'staff',
  payroll: 'staff',
  departments: 'staff',
  designations: 'staff',
  fees: 'fee',
  finance: 'fee',
  expenses: 'fee',
  exams: 'examination',
  marks: 'examination',
  attendance: 'attendance',
  transport: 'transport',
  tracking: 'transport',
  library: 'library',
  it: 'inventory',
  housekeeping: 'inventory',
  medical: 'inventory',
  canteen: 'inventory',
  inventory: 'inventory',
  communication: 'communication',
  notices: 'communication',
  lms: 'lms',
  homework: 'lms',
  certificates: 'certificates',
};

export const isModuleEnabledForUser = (user, moduleKey) => {
  if (!user || !user.role) return false;
  if (user.role.name === 'SUPER_ADMIN') return true;
  if (!moduleKey) return true;

  const modConfig = user.moduleAccess?.[moduleKey];
  if (modConfig && typeof modConfig.enabled === 'boolean') {
    return modConfig.enabled;
  }

  // If user has custom access mode enabled, deny modules not explicitly enabled
  if (user.useCustomAccess) {
    return false;
  }

  return true;
};

export const isSubModuleEnabledForUser = (user, moduleKey, subModuleKey) => {
  if (!isModuleEnabledForUser(user, moduleKey)) return false;
  if (!subModuleKey || user?.role?.name === 'SUPER_ADMIN') return true;

  const subMap = user?.moduleAccess?.[moduleKey]?.subModules;
  if (subMap && typeof subMap[subModuleKey] === 'boolean') {
    return subMap[subModuleKey];
  }
  return true;
};

export const resolveEffectivePermissions = (user) => {
  if (!user || !user.role) return [];
  if (user.role.name === 'SUPER_ADMIN') return ['*:*'];

  const roleCodes = (user.role.permissions || [])
    .map((p) => (typeof p === 'string' ? p : p?.code))
    .filter(Boolean);

  const grants = Array.isArray(user.permissionOverrides?.grant)
    ? user.permissionOverrides.grant
    : [];
  const denies = new Set(
    Array.isArray(user.permissionOverrides?.deny) ? user.permissionOverrides.deny : []
  );

  const effective = new Set([...roleCodes, ...grants]);
  for (const deniedCode of denies) {
    effective.delete(deniedCode);
  }
  return Array.from(effective);
};

export const userHasEffectivePermission = (user, requiredPermission) => {
  if (!user || !user.role) return false;
  if (user.role.name === 'SUPER_ADMIN') return true;

  const resource = requiredPermission.split(':')[0];
  const moduleKey = RESOURCE_TO_MODULE[resource];

  // Enforce module ON/OFF gate first
  if (moduleKey && !isModuleEnabledForUser(user, moduleKey)) {
    return false;
  }

  const effective = resolveEffectivePermissions(user);
  return effective.includes('*:*') || effective.includes(requiredPermission);
};
