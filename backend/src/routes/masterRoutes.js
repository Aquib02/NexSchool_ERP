import { Router } from 'express';
import * as masterController from '../controllers/masterController.js';
import { authenticate, checkModuleAccess, checkPermission } from '../middleware/authMiddleware.js';
import { resolveEffectivePermissions } from '../config/accessCatalog.js';

const router = Router();

router.use(authenticate);

// Block Students and Parents from all Master Configuration endpoints
router.use((req, res, next) => {
  const roleName = req.user?.role?.name;
  if (!roleName || ['STUDENT', 'PARENT'].includes(roleName)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Master Configuration is restricted to authorized administrators and staff.',
    });
  }
  next();
});

// Enforce module-level ON/OFF access dynamically based on :module parameter
const enforceModuleParam = (req, res, next) => {
  const mod = String(req.params.module || '').toLowerCase();
  return checkModuleAccess(mod)(req, res, next);
};

// Map :module to permission resource prefix
const MODULE_RESOURCE_MAP = {
  academic: 'academics',
  student: 'students',
  staff: 'staff',
  fee: 'fees',
  examination: 'exams',
  attendance: 'attendance',
  transport: 'transport',
  library: 'library',
  inventory: 'it',
  communication: 'communication',
};

const enforceModuleAction = (action) => (req, res, next) => {
  const roleName = req.user?.role?.name;
  if (roleName === 'SUPER_ADMIN') return next();

  const mod = String(req.params.module || '').toLowerCase();
  const resource = MODULE_RESOURCE_MAP[mod] || mod;

  // Admin / Principal (without custom deny overrides) has full Master Configuration access
  if (['ADMINISTRATOR', 'ADMIN', 'PRINCIPAL'].includes(roleName) && !req.user?.useCustomAccess) {
    return next();
  }

  // Other employees require explicit Master / Configure access granted by Admin
  const effective = resolveEffectivePermissions(req.user);
  const hasExplicitMasterSubModule = req.user?.moduleAccess?.[mod]?.subModules?.master === true;
  const hasConfigurePerm =
    effective.includes('*:*') ||
    effective.includes('masters:configure') ||
    effective.includes(`${resource}:configure`);

  if (!hasExplicitMasterSubModule && !hasConfigurePerm) {
    return res.status(403).json({
      success: false,
      message: `Access denied: Master Configuration for '${mod}' is restricted to Admin or explicitly authorized employees.`,
    });
  }

  if (action === 'view') {
    return next();
  }

  // For write/import/export actions, require either :configure or the specific action permission
  if (hasConfigurePerm) {
    return next();
  }

  return checkPermission(`${resource}:${action}`)(req, res, next);
};

router.get('/:module/:entity/export', enforceModuleParam, enforceModuleAction('export'), masterController.exportMasterRecords);
router.post('/:module/:entity/import', enforceModuleParam, enforceModuleAction('import'), masterController.importMasterRecords);

router.get('/:module/:entity', enforceModuleParam, enforceModuleAction('view'), masterController.listMasterRecords);
router.post('/:module/:entity', enforceModuleParam, enforceModuleAction('create'), masterController.createMasterRecord);
router.put('/:module/:entity/:id', enforceModuleParam, enforceModuleAction('update'), masterController.updateMasterRecord);
router.patch('/:module/:entity/:id/status', enforceModuleParam, enforceModuleAction('update'), masterController.toggleMasterStatus);
router.get('/:module/:entity/:id/audit', enforceModuleParam, enforceModuleAction('view'), masterController.getMasterRecordAudit);

export default router;
