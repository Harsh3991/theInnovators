import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';

interface SecurityMonitorProps {
  onThreatDetected?: (threat: any) => void;
  onAlertTriggered?: (alert: any) => void;
}

export const SecurityMonitor: React.FC<SecurityMonitorProps> = ({
  onThreatDetected,
  onAlertTriggered
}) => {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [threats, setThreats] = useState([
    {
      id: '1',
      type: 'Suspicious Login',
      severity: 'HIGH',
      timestamp: new Date(),
      message: 'Multiple failed login attempts detected',
    },
    {
      id: '2',
      type: 'Data Access Anomaly',
      severity: 'MEDIUM',
      timestamp: new Date(),
      message: 'Unusual data access pattern detected',
    },
  ]);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  const handleThreatPress = (threat: any) => {
    Alert.alert(
      'Threat Details',
      `${threat.type}\n\nSeverity: ${threat.severity}\nMessage: ${threat.message}`,
      [
        { text: 'Dismiss', style: 'cancel' },
        { text: 'Investigate', onPress: () => console.log('Investigating threat') }
      ]
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return '#D32F2F';
      case 'HIGH': return '#F57C00';
      case 'MEDIUM': return '#FBC02D';
      case 'LOW': return '#388E3C';
      default: return '#757575';
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* System Status */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>UEBA Security Status</Text>
          <View style={[
            styles.statusIndicator,
            { backgroundColor: isMonitoring ? '#4CAF50' : '#f44336' }
          ]}>
            <Text style={styles.statusText}>
              {isMonitoring ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
        </View>
        
        <View style={styles.metricsContainer}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>24/7</Text>
            <Text style={styles.metricLabel}>Monitoring</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{threats.length}</Text>
            <Text style={styles.metricLabel}>Active Threats</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>99.8%</Text>
            <Text style={styles.metricLabel}>Accuracy</Text>
          </View>
        </View>
      </View>

      {/* Threat List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Security Events</Text>
        {threats.map((threat) => (
          <TouchableOpacity
            key={threat.id}
            style={styles.threatCard}
            onPress={() => handleThreatPress(threat)}
          >
            <View style={styles.threatHeader}>
              <Text style={styles.threatType}>{threat.type}</Text>
              <View style={[
                styles.severityBadge,
                { backgroundColor: getSeverityColor(threat.severity) }
              ]}>
                <Text style={styles.severityText}>{threat.severity}</Text>
              </View>
            </View>
            <Text style={styles.threatMessage}>{threat.message}</Text>
            <Text style={styles.threatTimestamp}>
              {threat.timestamp.toLocaleTimeString()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Control Panel */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security Controls</Text>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: isMonitoring ? '#f44336' : '#4CAF50' }]}
          onPress={() => {
            setIsMonitoring(!isMonitoring);
            Alert.alert(
              'Security Monitor',
              `Monitoring ${!isMonitoring ? 'enabled' : 'disabled'}`
            );
          }}
        >
          <Text style={styles.controlButtonText}>
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: '#2196F3' }]}
          onPress={() => Alert.alert('Security Report', 'Generating comprehensive security report...')}
        >
          <Text style={styles.controlButtonText}>Generate Security Report</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statusCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  threatCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  threatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  threatType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  threatMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  threatTimestamp: {
    fontSize: 12,
    color: '#999',
  },
  controlButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  controlButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
