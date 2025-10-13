import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

interface AuthorizedProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  fallback?: ReactNode;
  showFallback?: boolean;
}

export const Authorized: React.FC<AuthorizedProps> = ({
  children,
  allowedRoles,
  fallback,
  showFallback = true
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return showFallback ? (
      fallback || (
        <View style={styles.container}>
          <MaterialCommunityIcons name="account-alert" size={48} color="#ff6b6b" />
          <Text style={styles.errorTitle}>Authentication Required</Text>
          <Text style={styles.errorMessage}>
            Please log in to access this feature.
          </Text>
        </View>
      )
    ) : null;
  }

  // Check if user has required role
  const hasPermission = allowedRoles.includes(user.role);

  if (!hasPermission) {
    return showFallback ? (
      fallback || (
        <View style={styles.container}>
          <MaterialCommunityIcons name="lock" size={48} color="#ff6b6b" />
          <Text style={styles.errorTitle}>Access Denied</Text>
          <Text style={styles.errorMessage}>
            You don't have permission to access this feature.
          </Text>
          <Text style={styles.roleInfo}>
            Required roles: {allowedRoles.join(', ')}
          </Text>
          <Text style={styles.roleInfo}>
            Your role: {user.role}
          </Text>
        </View>
      )
    ) : null;
  }

  // User has permission, render children
  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  roleInfo: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 4,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});