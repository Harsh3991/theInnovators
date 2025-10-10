import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { CustomerEngagement } from '../../components/CustomerEngagement';
import { VehicleHealthMonitor } from '../../components/VehicleHealthMonitor';

export default function FleetManagementScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fleet Management Hub</Text>
        <Text style={styles.subtitle}>
          Customer Relations & Vehicle Fleet Overview
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Customer Engagement Center</Text>
        <Text style={styles.sectionDescription}>
          AI-powered customer communication, service scheduling, and relationship management
        </Text>
        <CustomerEngagement />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fleet Health Overview</Text>
        <Text style={styles.sectionDescription}>
          Real-time monitoring and health assessment across your entire vehicle fleet
        </Text>
        <VehicleHealthMonitor />
      </View>
    </ScrollView>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 16,
    paddingTop: 20,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginBottom: 16,
    lineHeight: 20,
  },
});
