import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

export const RoleDebugInfo: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading auth state...</Text>
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        <MaterialCommunityIcons name="account-alert" size={24} color="#ff6b6b" />
        <Text style={styles.text}>User not authenticated</Text>
      </View>
    );
  }

  const canAccessCustomerEngagement = [UserRole.ADMIN, UserRole.MANAGER].includes(user.role);

  return (
    <View style={styles.container}>
      <View style={styles.infoRow}>
        <MaterialCommunityIcons name="account" size={20} color="#4a90e2" />
        <Text style={styles.label}>User:</Text>
        <Text style={styles.value}>{user.firstName} {user.lastName}</Text>
      </View>
      
      <View style={styles.infoRow}>
        <MaterialCommunityIcons name="email" size={20} color="#4a90e2" />
        <Text style={styles.label}>Email:</Text>
        <Text style={styles.value}>{user.email}</Text>
      </View>
      
      <View style={styles.infoRow}>
        <MaterialCommunityIcons name="shield-account" size={20} color="#4a90e2" />
        <Text style={styles.label}>Role:</Text>
        <Text style={[styles.value, styles.roleValue]}>{user.role}</Text>
      </View>
      
      <View style={styles.infoRow}>
        <MaterialCommunityIcons 
          name={canAccessCustomerEngagement ? "check-circle" : "close-circle"} 
          size={20} 
          color={canAccessCustomerEngagement ? "#4caf50" : "#ff6b6b"} 
        />
        <Text style={styles.label}>Customer Engagement Access:</Text>
        <Text style={[
          styles.value, 
          { color: canAccessCustomerEngagement ? "#4caf50" : "#ff6b6b" }
        ]}>
          {canAccessCustomerEngagement ? "ALLOWED" : "DENIED"}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    minWidth: 60,
    color: '#333',
  },
  value: {
    fontSize: 14,
    marginLeft: 8,
    color: '#666',
    flex: 1,
  },
  roleValue: {
    fontWeight: 'bold',
    color: '#4a90e2',
    textTransform: 'uppercase',
  },
  text: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});