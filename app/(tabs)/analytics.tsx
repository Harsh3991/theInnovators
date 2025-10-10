import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { ServiceScheduler } from '../../components/ServiceScheduler';
import { RCAAnalytics } from '../../components/RCAAnalytics';

export default function AnalyticsScreen() {
  const [activeView, setActiveView] = useState<'scheduling' | 'rca'>('scheduling');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics & Operations</Text>
        <Text style={styles.subtitle}>
          Service Scheduling & Root Cause Analysis Management
        </Text>
      </View>

      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            activeView === 'scheduling' && styles.activeToggle
          ]}
          onPress={() => setActiveView('scheduling')}
        >
          <Text style={[
            styles.toggleText,
            activeView === 'scheduling' && styles.activeToggleText
          ]}>
            📅 Service Scheduling
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            activeView === 'rca' && styles.activeToggle
          ]}
          onPress={() => setActiveView('rca')}
        >
          <Text style={[
            styles.toggleText,
            activeView === 'rca' && styles.activeToggleText
          ]}>
            🔍 RCA & CAPA
          </Text>
        </TouchableOpacity>
      </View>

      {activeView === 'scheduling' && (
        <View style={styles.viewContainer}>
          <ServiceScheduler />
        </View>
      )}

      {activeView === 'rca' && (
        <View style={styles.viewContainer}>
          <RCAAnalytics />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1976D2',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 22,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeToggle: {
    borderBottomColor: '#1976D2',
    backgroundColor: '#f0f8ff',
  },
  toggleText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeToggleText: {
    color: '#1976D2',
    fontWeight: 'bold',
  },
  viewContainer: {
    flex: 1,
  },
});