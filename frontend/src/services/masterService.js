import apiClient from './apiClient.js';

export const masterService = {
  // Unified Master Configuration CRUD
  list: (module, entity, params = {}) =>
    apiClient.get(`/masters/${module}/${entity}`, { params }),

  create: (module, entity, data) =>
    apiClient.post(`/masters/${module}/${entity}`, data),

  update: (module, entity, id, data) =>
    apiClient.put(`/masters/${module}/${entity}/${id}`, data),

  toggleStatus: (module, entity, id, data = {}) =>
    apiClient.patch(`/masters/${module}/${entity}/${id}/status`, data),

  getAudit: (module, entity, id) =>
    apiClient.get(`/masters/${module}/${entity}/${id}/audit`),

  exportRecords: (module, entity) =>
    apiClient.get(`/masters/${module}/${entity}/export`),

  importRecords: (module, entity, records) =>
    apiClient.post(`/masters/${module}/${entity}/import`, { records }),

  // Employee-Wise Access Control
  getAccessCatalog: () => apiClient.get('/rbac/access-catalog'),
  getEmployeesForAccess: (search = '') =>
    apiClient.get('/rbac/employees-access', { params: { search } }),
  getEmployeeAccessConfig: (userId) =>
    apiClient.get(`/rbac/employees-access/${userId}`),
  updateEmployeeAccessConfig: (userId, data) =>
    apiClient.put(`/rbac/employees-access/${userId}`, data),
};

export default masterService;
