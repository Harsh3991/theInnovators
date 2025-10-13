import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { ROLE_SETS, useRoleCheck } from '../utils/roleUtils';
import { Authorized } from './Authorized';

export const RoleBasedDemo: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    hasAccess: canAccessCustomerEngagement,
    isAdmin,
    isManager,
    isUser
  } = useRoleCheck(ROLE_SETS.CUSTOMER_ENGAGEMENT);

  const [testResults, setTestResults] = useState<string[]>([]);

  const runAccessTests = () => {
    const results: string[] = [];
    
    if (user) {
      results.push(`✓ User authenticated: ${user.email}`);
      results.push(`✓ User role: ${user.role}`);
      results.push(`${canAccessCustomerEngagement ? '✓' : '✗'} Customer Engagement access: ${canAccessCustomerEngagement ? 'ALLOWED' : 'DENIED'}`);
      results.push(`${isAdmin ? '✓' : '✗'} Admin privileges: ${isAdmin ? 'YES' : 'NO'}`);
      results.push(`${isManager ? '✓' : '✗'} Manager privileges: ${isManager ? 'YES' : 'NO'}`);
      results.push(`${isUser ? '✓' : '✗'} User role: ${isUser ? 'YES' : 'NO'}`);
    } else {
      results.push('✗ User not authenticated');
    }

    setTestResults(results);
  };

  const testCustomerEngagementAccess = () => {
    if (canAccessCustomerEngagement) {
      Alert.alert(
        'Access Granted',
        'You have permission to access Customer Engagement features!',
        [{ text: 'OK', style: 'default' }]
      );
    } else {
      Alert.alert(
        'Access Denied',
        `Sorry, your role (${user?.role || 'unknown'}) does not have permission to access Customer Engagement. Only admin and manager roles can access this feature.`,
        [{ text: 'OK', style: 'destructive' }]
      );
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Role-Based Access Demo</Text>
        <Text style={styles.errorText}>Please log in to test role-based access</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Role-Based Access Control Demo</Text>
      
      {/* Current User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current User Information</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="account" size={20} color="#4a90e2" />
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{user.firstName} {user.lastName}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="email" size={20} color="#4a90e2" />
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{user.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="shield-account" size={20} color="#4a90e2" />
            <Text style={styles.infoLabel}>Role:</Text>
            <Text style={[styles.infoValue, styles.roleText]}>{user.role.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* Access Tests */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Access Control Tests</Text>
        
        <TouchableOpacity style={styles.testButton} onPress={runAccessTests}>
          <MaterialCommunityIcons name="play-circle" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Run Access Tests</Text>
        </TouchableOpacity>

        {testResults.length > 0 && (
          <View style={styles.resultsCard}>
            {testResults.map((result, index) => (
              <Text key={index} style={styles.resultText}>{result}</Text>
            ))}
          </View>
        )}
      </View>

      {/* Customer Engagement Access Test */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Customer Engagement Access</Text>
        
        <TouchableOpacity 
          style={[
            styles.accessButton, 
            canAccessCustomerEngagement ? styles.accessGranted : styles.accessDenied
          ]} 
          onPress={testCustomerEngagementAccess}
        >
          <MaterialCommunityIcons 
            name={canAccessCustomerEngagement ? "check-circle" : "lock"} 
            size={24} 
            color="#fff" 
          />
          <Text style={styles.accessButtonText}>
            Test Customer Engagement Access
          </Text>
        </TouchableOpacity>

        <Text style={styles.accessDescription}>
          {canAccessCustomerEngagement 
            ? "✓ You have access to Customer Engagement features"
            : "✗ Access denied - Only admin and manager roles allowed"
          }
        </Text>
      </View>

      {/* Component Visibility Demo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Component Visibility Demo</Text>
        
        <View style={styles.demoCard}>
          <Text style={styles.demoLabel}>Admin Only Section:</Text>
          <Authorized allowedRoles={ROLE_SETS.ADMIN_ONLY}>
            <View style={[styles.protectedSection, { backgroundColor: '#ff6b6b' }]}>
              <Text style={styles.protectedText}>🔒 Admin Only Content</Text>
            </View>
          </Authorized>
        </View>

        <View style={styles.demoCard}>
          <Text style={styles.demoLabel}>Admin & Manager Section:</Text>
          <Authorized allowedRoles={ROLE_SETS.CUSTOMER_ENGAGEMENT}>
            <View style={[styles.protectedSection, { backgroundColor: '#4caf50' }]}>
              <Text style={styles.protectedText}>👥 Customer Engagement Content</Text>
            </View>
          </Authorized>
        </View>

        <View style={styles.demoCard}>
          <Text style={styles.demoLabel}>All Users Section:</Text>
          <Authorized allowedRoles={ROLE_SETS.ALL_AUTHENTICATED}>
            <View style={[styles.protectedSection, { backgroundColor: '#2196f3' }]}>
              <Text style={styles.protectedText}>🌐 Public Content</Text>
            </View>
          </Authorized>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <MaterialCommunityIcons name="logout" size={24} color="#fff" />
        <Text style={styles.logoutButtonText}>Logout & Test Different Role</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
    minWidth: 60,
    color: '#333',
  },
  infoValue: {
    fontSize: 16,
    marginLeft: 8,
    color: '#666',
    flex: 1,
  },
  roleText: {
    fontWeight: 'bold',
    color: '#4a90e2',
  },
  testButton: {
    backgroundColor: '#4a90e2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  resultsCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
  },
  resultText: {
    fontSize: 14,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  accessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  accessGranted: {
    backgroundColor: '#4caf50',
  },
  accessDenied: {
    backgroundColor: '#ff6b6b',
  },
  accessButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  accessDescription: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  demoCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  demoLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  protectedSection: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  protectedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#ff6b6b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    marginTop: 32,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
    textAlign: 'center',
    marginTop: 20,
  },
});