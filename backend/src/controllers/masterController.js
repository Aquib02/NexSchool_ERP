import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import { logAudit } from '../utils/auditLogger.js';

import MasterConfig from '../models/MasterConfig.js';
import AcademicSession from '../models/AcademicSession.js';
import SchoolClass from '../models/SchoolClass.js';
import Section from '../models/Section.js';
import Subject from '../models/Subject.js';
import Department from '../models/Department.js';
import Designation from '../models/Designation.js';
import FeeStructure from '../models/FeeStructure.js';
import Exam from '../models/Exam.js';
import Vehicle from '../models/Vehicle.js';
import Route from '../models/Route.js';
import Book from '../models/Book.js';
import Asset from '../models/Asset.js';
import CleaningSupply from '../models/CleaningSupply.js';
import MedicineInventory from '../models/MedicineInventory.js';
import CanteenItem from '../models/CanteenItem.js';
import Notice from '../models/Notice.js';
import AuditLog from '../models/AuditLog.js';
import Employee from '../models/Employee.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import { provisionStudentAndParentAccounts } from '../utils/accountProvisioner.js';

/**
 * Registry mapping (module, entity) -> { model, searchFields, statusField, populate, duplicateFields }
 * Entities not listed here automatically resolve to the centralized MasterConfig collection.
 */
const ENTITY_REGISTRY = {
  'academic:sessions': {
    model: AcademicSession,
    searchFields: ['name', 'status'],
    statusField: 'isActive',
    duplicateFields: ['name'],
    defaultSort: { startDate: -1 },
  },
  'academic:classes': {
    model: SchoolClass,
    searchFields: ['name', 'code', 'stream', 'medium'],
    statusField: 'isActive',
    populate: [{ path: 'classTeacherId', select: 'firstName lastName employeeId' }],
    duplicateFields: ['name', 'code', 'numericOrder'],
    defaultSort: { numericOrder: 1 },
  },
  'academic:sections': {
    model: Section,
    searchFields: ['name', 'roomNumber'],
    statusField: 'isActive',
    populate: [
      { path: 'classId', select: 'name code' },
      { path: 'classTeacherId', select: 'firstName lastName employeeId' },
    ],
    compositeDuplicate: ['name', 'classId'],
    defaultSort: { name: 1 },
  },
  'academic:subjects': {
    model: Subject,
    searchFields: ['name', 'code', 'type'],
    statusField: 'isActive',
    populate: [
      { path: 'classId', select: 'name code' },
      { path: 'assignedTeacherIds', select: 'firstName lastName employeeId' },
    ],
    compositeDuplicate: ['code', 'classId'],
    defaultSort: { name: 1 },
  },
  'staff:departments': {
    model: Department,
    searchFields: ['name', 'code', 'description'],
    statusField: 'isActive',
    populate: [{ path: 'headOfDepartment', select: 'firstName lastName employeeId' }],
    duplicateFields: ['name', 'code'],
    defaultSort: { name: 1 },
  },
  'staff:designations': {
    model: Designation,
    searchFields: ['title', 'code', 'description'],
    statusField: 'isActive',
    populate: [{ path: 'departmentId', select: 'name code' }],
    compositeDuplicate: ['title', 'departmentId'],
    defaultSort: { title: 1 },
  },
  'staff:employees': {
    model: Employee,
    searchFields: ['firstName', 'lastName', 'employeeId', 'email', 'phone'],
    statusField: 'status',
    activeValue: 'Active',
    inactiveValues: ['Terminated', 'Resigned', 'Suspended'],
    populate: [
      { path: 'departmentId', select: 'name code' },
      { path: 'designationId', select: 'title code' },
      { path: 'userId', select: 'username email isActive useCustomAccess' },
    ],
    duplicateFields: ['email'],
    defaultSort: { createdAt: -1 },
  },
  'student:students': {
    model: Student,
    searchFields: ['firstName', 'lastName', 'studentId', 'admissionNumber'],
    statusField: 'status',
    activeValue: 'Active',
    inactiveValues: ['Inactive', 'Transferred', 'Graduated', 'Expelled'],
    populate: [
      { path: 'classId', select: 'name code' },
      { path: 'sectionId', select: 'name' },
      { path: 'academicSessionId', select: 'name' },
      { path: 'parentId', select: 'parentId fatherName primaryContactNumber' },
    ],
    duplicateFields: ['studentId', 'admissionNumber'],
    defaultSort: { createdAt: -1 },
  },
  'fee:structures': {
    model: FeeStructure,
    searchFields: ['name'],
    statusField: 'isActive',
    populate: [
      { path: 'academicSessionId', select: 'name' },
      { path: 'classId', select: 'name code' },
    ],
    defaultSort: { createdAt: -1 },
  },
  'examination:exams': {
    model: Exam,
    searchFields: ['name', 'examType', 'status'],
    statusField: 'isActive',
    populate: [
      { path: 'academicSessionId', select: 'name' },
      { path: 'classes', select: 'name code' },
    ],
    defaultSort: { startDate: -1 },
  },
  'transport:vehicles': {
    model: Vehicle,
    searchFields: ['vehicleNumber', 'model', 'driver.name', 'driver.phone'],
    statusField: 'status',
    activeValue: 'Active',
    inactiveValues: ['In Maintenance', 'Decommissioned'],
    duplicateFields: ['vehicleNumber'],
    defaultSort: { vehicleNumber: 1 },
  },
  'transport:routes': {
    model: Route,
    searchFields: ['routeName', 'startLocation', 'endLocation'],
    statusField: 'isActive',
    populate: [{ path: 'vehicleId', select: 'vehicleNumber model' }],
    duplicateFields: ['routeName'],
    defaultSort: { routeName: 1 },
  },
  'library:books': {
    model: Book,
    searchFields: ['title', 'author', 'isbn', 'category', 'publisher'],
    statusField: 'isActive',
    defaultSort: { title: 1 },
  },
  'inventory:assets': {
    model: Asset,
    searchFields: ['assetTag', 'name', 'category', 'serialNumber'],
    statusField: 'status',
    activeValue: 'Available',
    inactiveValues: ['Retired', 'Under Repair', 'Damaged', 'Lost'],
    duplicateFields: ['assetTag'],
    defaultSort: { createdAt: -1 },
  },
  'inventory:supplies': {
    model: CleaningSupply,
    searchFields: ['itemName', 'category', 'supplier'],
    statusField: null,
    defaultSort: { itemName: 1 },
  },
  'inventory:medicines': {
    model: MedicineInventory,
    searchFields: ['name', 'genericName', 'category', 'batchNumber'],
    statusField: null,
    defaultSort: { name: 1 },
  },
  'inventory:canteen_items': {
    model: CanteenItem,
    searchFields: ['itemCode', 'name', 'category'],
    statusField: 'isAvailable',
    duplicateFields: ['itemCode'],
    defaultSort: { name: 1 },
  },
  'communication:notices': {
    model: Notice,
    searchFields: ['title', 'content', 'category'],
    statusField: null,
    populate: [{ path: 'authorId', select: 'username' }],
    defaultSort: { publishDate: -1 },
  },
};

const getEntityConfig = (moduleKey, entityKey) => {
  const mod = String(moduleKey || '').toLowerCase();
  const ent = String(entityKey || '').toLowerCase();
  const registryKey = `${mod}:${ent}`;
  if (ENTITY_REGISTRY[registryKey]) {
    return { ...ENTITY_REGISTRY[registryKey], isLookup: false, moduleKey: mod, entityKey: ent };
  }
  return {
    model: MasterConfig,
    isLookup: true,
    moduleKey: mod,
    entityKey: ent,
    searchFields: ['name', 'code', 'description'],
    statusField: 'isActive',
    populate: [
      { path: 'createdBy', select: 'username' },
      { path: 'updatedBy', select: 'username' },
    ],
    defaultSort: { sortOrder: 1, name: 1 },
  };
};

// ==================== LIST / SEARCH RECORDS ====================
export const listMasterRecords = asyncHandler(async (req, res) => {
  const { module, entity } = req.params;
  const {
    search = '',
    status = 'both', // 'active' | 'inactive' | 'both'
    page = 1,
    limit = 50,
    sortBy,
    sortOrder = 'asc',
    classId,
    departmentId,
    academicSessionId,
  } = req.query;

  const cfg = getEntityConfig(module, entity);
  const filter = {};

  if (cfg.isLookup) {
    filter.module = cfg.moduleKey;
    filter.entityType = cfg.entityKey;
  }

  // Optional relational filters
  if (classId && mongoose.Types.ObjectId.isValid(classId)) filter.classId = classId;
  if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) filter.departmentId = departmentId;
  if (academicSessionId && mongoose.Types.ObjectId.isValid(academicSessionId)) {
    filter.academicSessionId = academicSessionId;
  }

  // Status filter (Active / Inactive / Both)
  if (cfg.statusField && status !== 'both' && status !== 'all') {
    if (cfg.statusField === 'status') {
      if (status === 'active') filter.status = cfg.activeValue || 'Active';
      else if (status === 'inactive') filter.status = { $ne: cfg.activeValue || 'Active' };
    } else {
      filter[cfg.statusField] = status === 'active';
    }
  }

  // Search filter
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = cfg.searchFields.map((field) => ({ [field]: regex }));
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const sortObj = sortBy
    ? { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
    : cfg.defaultSort || { createdAt: -1 };

  let query = cfg.model.find(filter).sort(sortObj).skip(skip).limit(limitNum);
  if (cfg.populate) {
    for (const pop of cfg.populate) {
      query = query.populate(pop);
    }
  }

  const [total, records] = await Promise.all([
    cfg.model.countDocuments(filter),
    query.lean(),
  ]);

  return ApiResponse.ok(
    res,
    {
      records,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
    'Master records retrieved successfully'
  );
});

// ==================== CREATE RECORD ====================
export const createMasterRecord = asyncHandler(async (req, res) => {
  const { module, entity } = req.params;
  const cfg = getEntityConfig(module, entity);
  const payload = { ...req.body };

  if (cfg.isLookup) {
    if (!payload.name || !payload.code) {
      throw ApiError.badRequest('Code and Name are mandatory fields');
    }
    payload.module = cfg.moduleKey;
    payload.entityType = cfg.entityKey;
    payload.code = String(payload.code).trim().toUpperCase();
    payload.name = String(payload.name).trim();

    const dup = await MasterConfig.findOne({
      module: cfg.moduleKey,
      entityType: cfg.entityKey,
      $or: [{ code: payload.code }, { name: new RegExp(`^${payload.name}$`, 'i') }],
    });
    if (dup) {
      throw ApiError.conflict(`Duplicate record: '${payload.code}' or '${payload.name}' already exists.`);
    }
  } else {
    // Check single-field duplicates
    if (cfg.duplicateFields) {
      for (const field of cfg.duplicateFields) {
        if (payload[field] !== undefined && payload[field] !== '') {
          const val = typeof payload[field] === 'string' ? payload[field].trim() : payload[field];
          const exists = await cfg.model.findOne({ [field]: val });
          if (exists) {
            throw ApiError.conflict(`A record with ${field} '${val}' already exists.`);
          }
        }
      }
    }
    // Check composite duplicates (e.g. Section name + classId)
    if (cfg.compositeDuplicate) {
      const dupFilter = {};
      for (const f of cfg.compositeDuplicate) {
        dupFilter[f] = typeof payload[f] === 'string' ? payload[f].trim().toUpperCase() : payload[f];
      }
      const exists = await cfg.model.findOne(dupFilter);
      if (exists) {
        throw ApiError.conflict('Duplicate configuration already exists for this parent record.');
      }
    }
  }

  // Specialized provisioning for staff:employees
  if (cfg.moduleKey === 'staff' && cfg.entityKey === 'employees') {
    if (!payload.firstName || !payload.lastName || !payload.email || !payload.phone || !payload.gender || !payload.departmentId || !payload.designationId) {
      throw ApiError.badRequest('First Name, Last Name, Email, Phone, Gender, Department, and Designation are required');
    }
    if (!payload.employeeId) {
      const year = new Date().getFullYear();
      const count = await Employee.countDocuments();
      payload.employeeId = `EMP-${year}-${String(count + 1).padStart(4, '0')}`;
    }
    payload.email = String(payload.email).trim().toLowerCase();
    payload.joiningDate = payload.joiningDate ? new Date(payload.joiningDate) : new Date();
    if (payload.basicSalary !== undefined) {
      payload.salaryStructure = { basicSalary: Number(payload.basicSalary) || 0 };
    }
    if (payload.dateOfBirth && (payload.age === undefined || payload.age === '')) {
      const dob = new Date(payload.dateOfBirth);
      const today = new Date();
      let calcAge = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) calcAge--;
      payload.age = calcAge;
    }
  }

  // Specialized provisioning for student:students
  if (cfg.moduleKey === 'student' && cfg.entityKey === 'students') {
    if (!payload.firstName || !payload.lastName || !payload.dateOfBirth || !payload.gender || !payload.classId || !payload.sectionId || !payload.rollNumber) {
      throw ApiError.badRequest('First Name, Last Name, DOB, Gender, Class, Section, and Roll Number are required');
    }
    const year = new Date().getFullYear();
    if (!payload.studentId) {
      const count = await Student.countDocuments();
      payload.studentId = `STU-${year}-${String(count + 1).padStart(4, '0')}`;
    }
    if (!payload.admissionNumber) {
      const count = await Student.countDocuments();
      payload.admissionNumber = `ADM-${year}-${String(count + 1).padStart(4, '0')}`;
    }
    if (!payload.academicSessionId) {
      const currSess = await AcademicSession.findOne({ isCurrent: true }) || await AcademicSession.findOne().sort({ startDate: -1 });
      if (!currSess) throw ApiError.badRequest('No Academic Session found. Create an Academic Session first.');
      payload.academicSessionId = currSess._id;
    }
    if (!payload.parentId) {
      const pCount = await Parent.countDocuments();
      const parentDoc = await Parent.create({
        parentId: `PAR-${year}-${String(pCount + 1).padStart(4, '0')}`,
        fatherName: payload.fatherName || `${payload.firstName}'s Guardian`,
        primaryContactNumber: payload.fatherPhone || payload.contact?.phone || '0000000000',
        fatherEmail: payload.fatherEmail || '',
      });
      payload.parentId = parentDoc._id;
    }
  }

  payload.createdBy = req.user?._id || null;
  payload.updatedBy = req.user?._id || null;

  const created = await cfg.model.create(payload);

  // Post-create User provisioning for Employee
  if (cfg.moduleKey === 'staff' && cfg.entityKey === 'employees') {
    try {
      const [desig, dept] = await Promise.all([
        Designation.findById(created.designationId),
        Department.findById(created.departmentId),
      ]);
      const titleLower = (desig?.title || '').toLowerCase();
      const deptCode = (dept?.code || '').toUpperCase();
      let targetRoleName = 'TEACHER';
      if (titleLower.includes('account') || titleLower.includes('finance') || deptCode === 'FIN') targetRoleName = 'ACCOUNTANT';
      else if (titleLower.includes('librar') || deptCode === 'LIB') targetRoleName = 'LIBRARIAN';
      else if (titleLower.includes('transport') || titleLower.includes('driver') || deptCode === 'TRANS') targetRoleName = 'TRANSPORT_MANAGER';
      else if (titleLower.includes('nurse') || titleLower.includes('medic') || deptCode === 'MED') targetRoleName = 'MEDICAL_NURSE';

      const role = (await Role.findOne({ name: targetRoleName })) || (await Role.findOne({ name: 'TEACHER' }));
      let baseUsername = payload.customUsername?.trim().toLowerCase() || created.firstName.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      if (baseUsername.length < 3) baseUsername = `${baseUsername}emp`;
      let finalUsername = baseUsername;
      let suffix = 1;
      while (await User.exists({ username: finalUsername })) {
        finalUsername = `${baseUsername}${suffix++}`;
      }
      const finalPassword = payload.customPassword?.trim() || `${created.firstName.charAt(0).toUpperCase() + created.firstName.slice(1).toLowerCase()}@12345`;
      const newUser = await User.create({
        username: finalUsername,
        email: created.email,
        password: finalPassword,
        role: role._id,
        employeeId: created._id,
        isActive: true,
      });
      created.userId = newUser._id;
      await created.save();
    } catch (uErr) {
      console.warn('[Master:Employee] User provisioning warning:', uErr.message);
    }
  }

  // Post-create User provisioning for Student & Parent
  if (cfg.moduleKey === 'student' && cfg.entityKey === 'students') {
    try {
      const parentDoc = await Parent.findByIdAndUpdate(
        created.parentId,
        { $addToSet: { studentIds: created._id } },
        { new: true }
      );
      await provisionStudentAndParentAccounts({
        student: created,
        parent: parentDoc,
        studentEmail: created.contact?.email,
        parentEmail: parentDoc?.fatherEmail,
      });
    } catch (sErr) {
      console.warn('[Master:Student] Credential provisioning warning:', sErr.message);
    }
  }

  logAudit({
    req,
    action: 'MASTER_CREATED',
    resource: `${cfg.moduleKey}:${cfg.entityKey}`,
    resourceId: created._id,
    description: `Created ${cfg.moduleKey} ${cfg.entityKey} master record`,
    diff: { after: payload },
    status: 'SUCCESS',
  }).catch(() => {});

  return ApiResponse.created(res, created, 'Configuration saved successfully');
});

// ==================== UPDATE RECORD ====================
export const updateMasterRecord = asyncHandler(async (req, res) => {
  const { module, entity, id } = req.params;
  const cfg = getEntityConfig(module, entity);

  const existing = await cfg.model.findById(id);
  if (!existing) {
    throw ApiError.notFound('Master record not found');
  }

  const beforeSnapshot = existing.toObject();
  const updates = { ...req.body };
  delete updates._id;
  delete updates.createdAt;
  delete updates.createdBy;

  if (cfg.isLookup) {
    if (updates.code) updates.code = String(updates.code).trim().toUpperCase();
    if (updates.name) updates.name = String(updates.name).trim();
    const dup = await MasterConfig.findOne({
      _id: { $ne: id },
      module: cfg.moduleKey,
      entityType: cfg.entityKey,
      $or: [
        ...(updates.code ? [{ code: updates.code }] : []),
        ...(updates.name ? [{ name: new RegExp(`^${updates.name}$`, 'i') }] : []),
      ],
    });
    if (dup) {
      throw ApiError.conflict('Another record with this code or name already exists.');
    }
  } else if (cfg.duplicateFields) {
    for (const field of cfg.duplicateFields) {
      if (updates[field] !== undefined && updates[field] !== '') {
        const val = typeof updates[field] === 'string' ? updates[field].trim() : updates[field];
        const dup = await cfg.model.findOne({ _id: { $ne: id }, [field]: val });
        if (dup) {
          throw ApiError.conflict(`Another record with ${field} '${val}' already exists.`);
        }
      }
    }
  }

  if (cfg.moduleKey === 'staff' && cfg.entityKey === 'employees' && updates.basicSalary !== undefined) {
    existing.salaryStructure = {
      ...(existing.salaryStructure?.toObject?.() || existing.salaryStructure || {}),
      basicSalary: Number(updates.basicSalary) || 0,
    };
  }

  Object.assign(existing, updates);
  existing.updatedBy = req.user?._id || null;
  await existing.save();

  if (cfg.moduleKey === 'staff' && cfg.entityKey === 'employees' && existing.userId) {
    const userSync = {};
    if (updates.email) userSync.email = existing.email;
    if (updates.status) userSync.isActive = existing.status === 'Active' || existing.status === 'On Leave';
    if (Object.keys(userSync).length > 0) {
      User.findByIdAndUpdate(existing.userId, userSync).catch(() => {});
    }
  }

  logAudit({
    req,
    action: 'MASTER_UPDATED',
    resource: `${cfg.moduleKey}:${cfg.entityKey}`,
    resourceId: existing._id,
    description: `Updated ${cfg.moduleKey} ${cfg.entityKey} master record`,
    diff: { before: beforeSnapshot, after: updates },
    status: 'SUCCESS',
  }).catch(() => {});

  return ApiResponse.ok(res, existing, 'Configuration updated successfully');
});

// ==================== TOGGLE ACTIVE / INACTIVE STATUS ====================
export const toggleMasterStatus = asyncHandler(async (req, res) => {
  const { module, entity, id } = req.params;
  const cfg = getEntityConfig(module, entity);

  if (!cfg.statusField) {
    throw ApiError.badRequest('Status toggle is not supported for this entity');
  }

  const record = await cfg.model.findById(id);
  if (!record) {
    throw ApiError.notFound('Master record not found');
  }

  // Prevent deactivating the live current academic session
  if (cfg.moduleKey === 'academic' && cfg.entityKey === 'sessions' && record.isCurrent && record.isActive) {
    throw ApiError.badRequest('Cannot deactivate the currently active Academic Session. Set another session as current first.');
  }

  let newStatus;
  if (cfg.statusField === 'status') {
    const activeVal = cfg.activeValue || 'Active';
    const inactiveVal = cfg.inactiveValues?.[0] || 'Decommissioned';
    newStatus = record.status === activeVal ? inactiveVal : activeVal;
    record.status = req.body.status || newStatus;
  } else {
    newStatus = typeof req.body.isActive === 'boolean' ? req.body.isActive : !record[cfg.statusField];
    record[cfg.statusField] = newStatus;
  }

  record.updatedBy = req.user?._id || null;
  await record.save();

  logAudit({
    req,
    action: 'MASTER_STATUS_CHANGED',
    resource: `${cfg.moduleKey}:${cfg.entityKey}`,
    resourceId: record._id,
    description: `Changed status of ${cfg.moduleKey} ${cfg.entityKey} to ${newStatus}`,
    diff: { after: { status: newStatus } },
    status: 'SUCCESS',
  }).catch(() => {});

  return ApiResponse.ok(res, record, `Record marked as ${newStatus === true || newStatus === 'Active' || newStatus === 'Available' ? 'Active' : 'Inactive'}`);
});

// ==================== RECORD AUDIT HISTORY ====================
export const getMasterRecordAudit = asyncHandler(async (req, res) => {
  const { module, entity, id } = req.params;
  const logs = await AuditLog.find({
    $or: [
      { resourceId: String(id) },
      { resource: `${String(module).toLowerCase()}:${String(entity).toLowerCase()}`, resourceId: String(id) },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  return ApiResponse.ok(res, logs, 'Audit history retrieved');
});

// ==================== EXPORT CSV ====================
export const exportMasterRecords = asyncHandler(async (req, res) => {
  const { module, entity } = req.params;
  const cfg = getEntityConfig(module, entity);
  const filter = cfg.isLookup ? { module: cfg.moduleKey, entityType: cfg.entityKey } : {};
  const records = await cfg.model.find(filter).sort(cfg.defaultSort || { createdAt: -1 }).lean();

  return ApiResponse.ok(res, records, 'Export data retrieved');
});

// ==================== BULK IMPORT ====================
export const importMasterRecords = asyncHandler(async (req, res) => {
  const { module, entity } = req.params;
  const { records } = req.body;
  if (!Array.isArray(records) || records.length === 0) {
    throw ApiError.badRequest('An array of records is required for import');
  }

  const cfg = getEntityConfig(module, entity);
  let createdCount = 0;
  let skippedCount = 0;
  const errors = [];

  for (let i = 0; i < records.length; i++) {
    try {
      const row = { ...records[i] };
      if (cfg.isLookup) {
        if (!row.name || !row.code) {
          skippedCount++;
          continue;
        }
        row.module = cfg.moduleKey;
        row.entityType = cfg.entityKey;
        row.code = String(row.code).trim().toUpperCase();
        row.name = String(row.name).trim();
        const exists = await MasterConfig.findOne({
          module: cfg.moduleKey,
          entityType: cfg.entityKey,
          code: row.code,
        });
        if (exists) {
          skippedCount++;
          continue;
        }
      }
      row.createdBy = req.user?._id || null;
      row.updatedBy = req.user?._id || null;
      await cfg.model.create(row);
      createdCount++;
    } catch (err) {
      skippedCount++;
      errors.push({ row: i + 1, message: err.message });
    }
  }

  logAudit({
    req,
    action: 'MASTER_BULK_IMPORT',
    resource: `${cfg.moduleKey}:${cfg.entityKey}`,
    description: `Bulk imported ${createdCount} records (${skippedCount} skipped)`,
    status: 'SUCCESS',
  }).catch(() => {});

  return ApiResponse.ok(
    res,
    { createdCount, skippedCount, errors },
    `Import completed: ${createdCount} created, ${skippedCount} skipped`
  );
});
