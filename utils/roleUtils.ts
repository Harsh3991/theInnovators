import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

/**
 * Hook to check if the current user has specific roles
 * @param allowedRoles Array of roles that are allowed
 * @returns Object with access information
 */
export const useRoleCheck = (allowedRoles: UserRole[]) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  const hasAccess = isAuthenticated && user && allowedRoles.includes(user.role);
  
  return {
    hasAccess: !!hasAccess,
    userRole: user?.role,
    isAuthenticated,
    isLoading,
    user,
    // Helper functions
    isAdmin: user?.role === UserRole.ADMIN,
    isManager: user?.role === UserRole.MANAGER,
    isUser: user?.role === UserRole.USER,
    // Check specific access
    canAccessCustomerEngagement: hasAccess && [UserRole.ADMIN, UserRole.MANAGER].includes(user.role),
  };
};

/**
 * Utility function to check if a user has specific roles
 * @param userRole Current user role
 * @param allowedRoles Array of allowed roles
 * @returns boolean
 */
export const checkRoleAccess = (userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean => {
  return userRole ? allowedRoles.includes(userRole) : false;
};

/**
 * Predefined role sets for common use cases
 */
export const ROLE_SETS = {
  // Admin only
  ADMIN_ONLY: [UserRole.ADMIN],
  
  // Admin and Manager
  ADMIN_MANAGER: [UserRole.ADMIN, UserRole.MANAGER],
  
  // All authenticated users
  ALL_AUTHENTICATED: [UserRole.ADMIN, UserRole.MANAGER, UserRole.USER, UserRole.CUSTOMER],
  
  // Customer Engagement access (as per requirements)
  CUSTOMER_ENGAGEMENT: [UserRole.ADMIN, UserRole.MANAGER],
};