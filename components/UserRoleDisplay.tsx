import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

// Simple component to show current user role for testing
export const UserRoleDisplay: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Not logged in</Text>
      </View>
    );
  }

  const canAccessCustomerEngagement = [UserRole.ADMIN, UserRole.MANAGER].includes(user.role);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Logged in as: {user.email} ({user.role})
      </Text>
      <Text style={[styles.text, { 
        color: canAccessCustomerEngagement ? '#4caf50' : '#ff6b6b' 
      }]}>
        Customer Engagement: {canAccessCustomerEngagement ? 'ACCESSIBLE' : 'BLOCKED'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    margin: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  text: {
    fontSize: 12,
    color: '#333',
    marginBottom: 2,
  },
});