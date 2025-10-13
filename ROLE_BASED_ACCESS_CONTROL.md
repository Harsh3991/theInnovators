# Role-Based Access Control Implementation

## Overview
This implementation provides comprehensive role-based access control for the CustomerEngagement component and other sensitive features. Only users with `admin` or `manager` roles can access CustomerEngagement functionality.

## Authenticated Users
- **Admin**: admin@motosphere.com / admin123
- **Manager**: manager@motosphere.com / manager123
- **Any other email**: Gets assigned "user" role with limited access

## Key Components

### 1. Authorized Wrapper Component (`components/Authorized.tsx`)
A reusable component that conditionally renders content based on user roles:
```tsx
<Authorized allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
  <CustomerEngagement />
</Authorized>
```

### 2. Role Utilities (`utils/roleUtils.ts`)
Provides helper functions and predefined role sets:
- `useRoleCheck()` - Hook for checking user roles
- `ROLE_SETS` - Predefined role combinations
- `checkRoleAccess()` - Utility function for role validation

### 3. Updated Auth System
- Enhanced `useAuth` hook with role management
- Mock authentication service with predefined admin/manager users
- Automatic role assignment for new users (defaults to "user")

### 4. Protected Areas

#### Frontend Protection:
- **explore.tsx**: CustomerEngagement section wrapped with Authorized component
- **AdminDashboard.tsx**: handleCustomerEngagement function checks permissions
- Shows appropriate error messages for unauthorized access

#### Role Hierarchy:
- `ADMIN`: Full access to all features
- `MANAGER`: Access to CustomerEngagement and management features  
- `USER`: Limited access, cannot view CustomerEngagement
- `CUSTOMER`: Legacy role, treated as USER

## Implementation Details

### CustomerEngagement Access Control
```tsx
// In explore.tsx
<Authorized allowedRoles={ROLE_SETS.CUSTOMER_ENGAGEMENT}>
  <CustomerEngagement />
</Authorized>

// In AdminDashboard.tsx  
const handleCustomerEngagement = () => {
  if (!user || ![UserRole.ADMIN, UserRole.MANAGER].includes(user.role)) {
    Alert.alert('Access Denied', 'Only admin and manager roles can access this feature.');
    return;
  }
  // Proceed with navigation...
};
```

### Demo Component (`components/RoleBasedDemo.tsx`)
Interactive demonstration showing:
- Current user role and permissions
- Access control testing
- Component visibility based on roles
- Real-time permission validation

## Testing

### Test Scenarios:
1. **Admin Login**: admin@motosphere.com / admin123
   - ✅ Should see CustomerEngagement
   - ✅ Should pass all access tests

2. **Manager Login**: manager@motosphere.com / manager123  
   - ✅ Should see CustomerEngagement
   - ✅ Should pass CustomerEngagement access test

3. **User Login**: any other email / any password
   - ❌ Should NOT see CustomerEngagement
   - ❌ Should get "Access Denied" message
   - ✅ Should see other public content

## Security Features

### Frontend-Only Implementation
This is a frontend-only demonstration using mock data. In production:
- Backend API should validate permissions
- JWT tokens should include role information
- Database should enforce role-based data access

### Error Handling
- Graceful fallback for unauthorized access
- Clear error messages explaining permission requirements
- No sensitive information leaked in error messages

### User Experience
- Seamless experience for authorized users
- Clear feedback for unauthorized access attempts
- Consistent styling across protected components

## Files Modified/Created

### New Files:
- `components/Authorized.tsx` - Role-based wrapper component
- `components/RoleBasedDemo.tsx` - Interactive demo
- `components/RoleDebugInfo.tsx` - Debug information display
- `utils/roleUtils.ts` - Role utility functions

### Modified Files:
- `types/index.ts` - Added ADMIN, MANAGER, USER roles
- `services/authService.ts` - Updated role assignments
- `hooks/useAuth.tsx` - Added role-based helper functions
- `app/(tabs)/explore.tsx` - Protected CustomerEngagement
- `components/AdminDashboard.tsx` - Added permission checks

## Usage Examples

### Basic Protection:
```tsx
<Authorized allowedRoles={[UserRole.ADMIN]}>
  <AdminOnlyContent />
</Authorized>
```

### Using Role Hook:
```tsx
const { hasAccess, isAdmin } = useRoleCheck([UserRole.ADMIN, UserRole.MANAGER]);

if (hasAccess) {
  // Render protected content
}
```

### Predefined Role Sets:
```tsx
<Authorized allowedRoles={ROLE_SETS.CUSTOMER_ENGAGEMENT}>
  <CustomerEngagement />
</Authorized>
```

## Next Steps

For production deployment:
1. Replace mock authentication with real backend
2. Implement JWT-based role validation
3. Add server-side permission checks
4. Implement role-based data filtering
5. Add audit logging for access attempts