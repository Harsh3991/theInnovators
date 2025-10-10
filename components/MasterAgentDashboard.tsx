// Master Agent Dashboard - Central orchestration and coordination interface
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { useMasterAgent } from '../hooks/useMasterAgent';
import { AgentType, MaintenanceSeverity } from '../types';

const { width } = Dimensions.get('window');

interface AgentCardProps {
  agentId: string;
  name: string;
  type: AgentType;
  status: 'active' | 'idle' | 'error' | 'maintenance';
  performance: number;
  tasksCompleted: number;
  onPress: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agentId,
  name,
  type,
  status,
  performance,
  tasksCompleted,
  onPress,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#4CAF50';
      case 'idle': return '#FFC107';
      case 'error': return '#F44336';
      case 'maintenance': return '#9C27B0';
      default: return '#757575';
    }
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return '#4CAF50';
    if (performance >= 75) return '#FF9800';
    return '#F44336';
  };

  return (
    <TouchableOpacity style={styles.agentCard} onPress={onPress}>
      <View style={styles.agentHeader}>
        <Text style={styles.agentName}>{name}</Text>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(status) }]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>
      
      <Text style={styles.agentType}>{type}</Text>
      
      <View style={styles.agentMetrics}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Performance</Text>
          <Text style={[styles.metricValue, { color: getPerformanceColor(performance) }]}>
            {performance}%
          </Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Tasks</Text>
          <Text style={styles.metricValue}>{tasksCompleted}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface SystemMetricProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
}

const SystemMetric: React.FC<SystemMetricProps> = ({ title, value, subtitle, color = '#2196F3' }) => (
  <View style={styles.systemMetric}>
    <Text style={styles.metricTitle}>{title}</Text>
    <Text style={[styles.metricMainValue, { color }]}>{value}</Text>
    {subtitle && <Text style={styles.metricSubtitle}>{subtitle}</Text>}
  </View>
);

interface AlertItemProps {
  severity: MaintenanceSeverity;
  message: string;
  timestamp: Date;
  onPress: () => void;
}

const AlertItem: React.FC<AlertItemProps> = ({ severity, message, timestamp, onPress }) => {
  const getSeverityColor = (severity: MaintenanceSeverity) => {
    switch (severity) {
      case MaintenanceSeverity.CRITICAL: return '#D32F2F';
      case MaintenanceSeverity.HIGH: return '#F57C00';
      case MaintenanceSeverity.MEDIUM: return '#FBC02D';
      case MaintenanceSeverity.LOW: return '#388E3C';
      default: return '#757575';
    }
  };

  return (
    <TouchableOpacity style={styles.alertItem} onPress={onPress}>
      <View style={[styles.severityIndicator, { backgroundColor: getSeverityColor(severity) }]} />
      <View style={styles.alertContent}>
        <Text style={styles.alertMessage}>{message}</Text>
        <Text style={styles.alertTimestamp}>
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export const MasterAgentDashboard: React.FC = () => {
  const {
    isInitialized,
    status,
    systemHealth,
    workerAgents,
    performance,
    taskQueue,
    addTask,
    processVehicle,
    getSystemStatus,
    initialize,
    cleanup,
  } = useMasterAgent();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'agents' | 'alerts'>('overview');

  // Derived data from the hook
  const agents = Object.values(workerAgents);
  const systemStatus = getSystemStatus();
  const isCoordinating = status === 'active';
  const completedTasks = taskQueue.filter(task => task.status === 'completed').length;
  const pendingTasks = taskQueue.filter(task => task.status === 'pending').length;
  
  // Mock alert data (in real app, this would come from a dedicated alerts hook)
  const recentAlerts = [
    {
      severity: MaintenanceSeverity.HIGH,
      message: 'Engine temperature critical in Vehicle VH-001',
      timestamp: new Date(Date.now() - 5 * 60000), // 5 minutes ago
    },
    {
      severity: MaintenanceSeverity.MEDIUM,
      message: 'Brake pads wear detected in Vehicle VH-003',
      timestamp: new Date(Date.now() - 15 * 60000), // 15 minutes ago
    },
    {
      severity: MaintenanceSeverity.LOW,
      message: 'Routine maintenance due for Vehicle VH-005',
      timestamp: new Date(Date.now() - 30 * 60000), // 30 minutes ago
    },
  ];

  // System metrics
  const systemMetrics = {
    activeVehicles: 42, // This would come from vehicle data hook
    totalPredictions: completedTasks,
    scheduledAppointments: pendingTasks,
    activeAlerts: systemStatus.alerts,
  };

  // Orchestration stats
  const orchestrationStats = {
    totalCoordinationCycles: Math.floor(performance.throughput),
    tasksCompleted: completedTasks,
    successRate: performance.successRate,
    averageResponseTime: performance.averageResponseTime,
  };

  // Coordination functions
  const coordinateAgents = async () => {
    try {
      console.log(`[${new Date().toLocaleTimeString()}] Starting agent coordination...`);
      // In a real implementation, this would trigger actual agent coordination
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate coordination time
      console.log(`[${new Date().toLocaleTimeString()}] Agent coordination completed successfully`);
    } catch (error) {
      console.log(`[${new Date().toLocaleTimeString()}] Agent coordination failed: ${error}`);
    }
  };

  const pauseCoordination = () => {
    console.log(`[${new Date().toLocaleTimeString()}] Coordination paused by user`);
  };

  const resumeCoordination = () => {
    console.log(`[${new Date().toLocaleTimeString()}] Coordination resumed by user`);
  };

  const executeEmergencyProtocol = () => {
    console.log(`[${new Date().toLocaleTimeString()}] EMERGENCY PROTOCOL ACTIVATED`);
    // In a real implementation, this would trigger emergency procedures
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await coordinateAgents();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh system status');
    } finally {
      setRefreshing(false);
    }
  };

  const handleEmergencyProtocol = () => {
    Alert.alert(
      'Emergency Protocol',
      'This will activate emergency protocols and prioritize critical maintenance tasks. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Activate',
          style: 'destructive',
          onPress: executeEmergencyProtocol,
        },
      ]
    );
  };

  const handleAgentPress = (agentId: string) => {
    // Navigate to specific agent details (would be implemented with navigation)
    Alert.alert('Agent Details', `Viewing details for agent: ${agentId}`);
  };

  const handleAlertPress = (alert: any) => {
    Alert.alert(
      'Alert Details',
      `${alert.message}\\n\\nSeverity: ${alert.severity}\\nTime: ${alert.timestamp.toLocaleString()}`,
      [{ text: 'OK' }]
    );
  };

  const renderOverview = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>System Overview</Text>
      
      <View style={styles.metricsGrid}>
        <SystemMetric
          title="Active Vehicles"
          value={systemMetrics.activeVehicles}
          subtitle="monitoring"
          color="#4CAF50"
        />
        <SystemMetric
          title="Predictions"
          value={systemMetrics.totalPredictions}
          subtitle="generated"
          color="#2196F3"
        />
        <SystemMetric
          title="Appointments"
          value={systemMetrics.scheduledAppointments}
          subtitle="scheduled"
          color="#FF9800"
        />
        <SystemMetric
          title="Alerts"
          value={systemMetrics.activeAlerts}
          subtitle="active"
          color={systemMetrics.activeAlerts > 10 ? '#F44336' : '#4CAF50'}
        />
      </View>

      <View style={styles.orchestrationPanel}>
        <Text style={styles.panelTitle}>Orchestration Control</Text>
        <View style={styles.controlButtons}>
          {isCoordinating ? (
            <TouchableOpacity style={styles.pauseButton} onPress={pauseCoordination}>
              <Text style={styles.buttonText}>Pause Coordination</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.resumeButton} onPress={resumeCoordination}>
              <Text style={styles.buttonText}>Resume Coordination</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencyProtocol}>
            <Text style={styles.buttonText}>Emergency Protocol</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsPanel}>
        <Text style={styles.panelTitle}>Performance Stats</Text>
        <Text style={styles.statItem}>
          Coordination Cycles: {orchestrationStats.totalCoordinationCycles}
        </Text>
        <Text style={styles.statItem}>
          Tasks Completed: {orchestrationStats.tasksCompleted}
        </Text>
        <Text style={styles.statItem}>
          Success Rate: {(orchestrationStats.successRate * 100).toFixed(1)}%
        </Text>
        <Text style={styles.statItem}>
          Avg Response Time: {orchestrationStats.averageResponseTime.toFixed(0)}ms
        </Text>
      </View>
    </View>
  );

  const renderAgents = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Worker Agents</Text>
      <View style={styles.agentsGrid}>
        {agents.map((agent) => (
          <AgentCard
            key={agent.id}
            agentId={agent.id}
            name={agent.name}
            type={agent.type}
            status={agent.status}
            performance={agent.performance.successRate * 100}
            tasksCompleted={agent.performance.tasksCompleted}
            onPress={() => handleAgentPress(agent.id)}
          />
        ))}
      </View>
    </View>
  );

  const renderAlerts = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Recent Alerts</Text>
      <ScrollView style={styles.alertsList}>
        {recentAlerts.map((alert, index) => (
          <AlertItem
            key={index}
            severity={alert.severity}
            message={alert.message}
            timestamp={alert.timestamp}
            onPress={() => handleAlertPress(alert)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Agentic AI Maintenance System</Text>
        <Text style={styles.subtitle}>Master Agent Dashboard</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
          onPress={() => setSelectedTab('overview')}
        >
          <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'agents' && styles.activeTab]}
          onPress={() => setSelectedTab('agents')}
        >
          <Text style={[styles.tabText, selectedTab === 'agents' && styles.activeTabText]}>
            Agents
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'alerts' && styles.activeTab]}
          onPress={() => setSelectedTab('alerts')}
        >
          <Text style={[styles.tabText, selectedTab === 'alerts' && styles.activeTabText]}>
            Alerts ({recentAlerts.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'agents' && renderAgents()}
        {selectedTab === 'alerts' && renderAlerts()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1976D2',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#1976D2',
  },
  tabText: {
    fontSize: 16,
    color: '#757575',
  },
  activeTabText: {
    color: '#1976D2',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  systemMetric: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  metricTitle: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
  metricMainValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  metricSubtitle: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  orchestrationPanel: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pauseButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.45,
  },
  resumeButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.45,
  },
  emergencyButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.45,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
  statsPanel: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statItem: {
    fontSize: 14,
    marginBottom: 8,
    color: '#333',
  },
  agentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  agentCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  agentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusIndicator: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  agentType: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 12,
  },
  agentMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#757575',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  alertsList: {
    maxHeight: 400,
  },
  alertItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  severityIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  alertTimestamp: {
    fontSize: 12,
    color: '#757575',
  },
});