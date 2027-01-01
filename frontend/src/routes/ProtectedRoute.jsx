import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';

export const ProtectedRoute = ({
  allowedRoles,
  requiredPermission,
  requiredModule,
  requiredSubModule,
  masterConfig,
  children,
}) => {
  const { isAuthenticated, isLoading, hasRole, hasPermission, hasModuleAccess, hasMasterAccess } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Verifying ERP security credentials..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (masterConfig && !hasMasterAccess(masterConfig.module, masterConfig.resource)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (requiredModule && !hasModuleAccess(requiredModule, requiredSubModule)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
