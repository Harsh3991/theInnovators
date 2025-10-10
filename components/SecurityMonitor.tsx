import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useUebaMonitor } from '../hooks/useUebaMonitor';
import { useMasterAgent } from '../hooks/useMasterAgent';
import { 
  UEBAEvent, 
  SecuritySeverity,
  AnomalyType,
  EntityType
} from '../types';

interface SecurityMonitorProps {
  onThreatDetected?: (threat: UEBAEvent) => void;
  onAlertTriggered?: (alert: UEBAEvent) => void;
}

export const SecurityMonitor: React.FC<SecurityMonitorProps> = ({
  onThreatDetected,
  onAlertTriggered
}) => {
  const { 
    securityEvents, 
    securityMetrics,
    isMonitoring,
    analyzeUserBehavior,
    detectAnomalies,
    getPerformanceMetrics
  } = useUebaMonitor();

  const { status } = useMasterAgent();

  const [selectedEvent, setSelectedEvent] = useState<UEBAEvent | null>(null);
  const [selectedThreat, setSelectedThreat] = useState<UEBAEvent | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<UEBAEvent | null>(null);
  const [showThreatModal, setShowThreatModal] = useState(false);
  
  // Create derived arrays from securityEvents for UI compatibility
  const threats = securityEvents.filter(event => 
    event.anomalyType === AnomalyType.UNAUTHORIZED_ACCESS || event.anomalyType === AnomalyType.SYSTEM_COMPROMISE
  );
  const alerts = securityEvents.filter(event => 
    event.severity === SecuritySeverity.CRITICAL || event.severity === SecuritySeverity.HIGH
  );
  
  // Mock data for UI compatibility
  const behaviorAnalysis = securityEvents.map(event => ({
    id: event.id,
    userId: event.entityId,
    riskScore: event.riskScore,
    anomalies: [event.description],
    loginAttempts: Math.floor(Math.random() * 10) + 1,
    accessViolations: Math.floor(Math.random() * 3),
    dataAccessed: Math.floor(Math.random() * 100) / 10,
    analysisStart: new Date(event.timestamp.getTime() - 24 * 60 * 60 * 1000),
    analysisEnd: event.timestamp,
    sessionDetails: {
      loginTime: event.timestamp,
      duration: '2h 15m',
      location: 'Office Network'
    }
  }));
  
  const accessLogs = securityEvents.map(event => ({
    id: event.id,
    userId: event.entityId,
    resource: `${event.entityType}_resource`,
    action: event.actionTaken,
    timestamp: event.timestamp,
    result: event.falsePositive ? 'Denied' : 'Allowed',
    success: !event.falsePositive,
    ipAddress: '192.168.1.' + (Math.floor(Math.random() * 255) + 1),
    location: 'Office Network',
    failureReason: event.falsePositive ? 'Access denied - suspicious activity' : null
  }));
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'threats' | 'behavior' | 'access'>('dashboard');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (threats.length > 0) {
      const criticalThreats = threats.filter(t => t.severity === SecuritySeverity.CRITICAL);
      if (criticalThreats.length > 0 && onThreatDetected) {
        onThreatDetected(criticalThreats[0]);
      }
    }
  }, [threats, onThreatDetected]);

  useEffect(() => {
    if (alerts.length > 0) {
      const unacknowledgedAlerts = alerts;
      if (unacknowledgedAlerts.length > 0 && onAlertTriggered) {
        onAlertTriggered(unacknowledgedAlerts[0]);
      }
    }
  }, [alerts, onAlertTriggered]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Mock refresh - in real implementation would trigger actual monitoring
      console.log('Security monitoring refreshed');
    } catch (error) {
      console.error('Refresh failed:', error);
    }
    setRefreshing(false);
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      // Mock alert acknowledgment
      Alert.alert('Success', 'Alert acknowledged');
    } catch (error) {
      Alert.alert('Error', 'Failed to acknowledge alert');
    }
  };

  const handleBlockThreat = async (threatId: string) => {
    try {
      // Mock threat blocking
      Alert.alert('Success', 'Threat blocked successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to block threat');
    }
  };

  const getThreatSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#f44336';
      case 'critical': return '#9C27B0';
      default: return '#666';
    }
  };

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'authentication': return '#2196F3';
      case 'access_violation': return '#f44336';
      case 'data_exfiltration': return '#9C27B0';
      case 'malware': return '#FF5722';
      case 'network_intrusion': return '#E91E63';
      default: return '#666';
    }
  };

  const renderSecurityDashboard = () => (
    <ScrollView 
      style={styles.contentContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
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
        
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{threats.length}</Text>
            <Text style={styles.metricLabel}>Active Threats</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{alerts.length}</Text>
            <Text style={styles.metricLabel}>Open Alerts</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{securityEvents.length}</Text>
            <Text style={styles.metricLabel}>Behavior Patterns</Text>
          </View>
        </View>
      </View>

      {/* Security Metrics Cards */}
      <View style={styles.metricsGrid}>
        <View style={styles.securityMetricCard}>
          <Text style={styles.metricName}>Risk Score</Text>
          <Text style={[
            styles.metricValue,
            { color: getThreatSeverityColor(securityMetrics.threatLevel) }
          ]}>
            {Math.round(securityMetrics.riskScore * 100)}%
          </Text>
          <Text style={styles.metricDescription}>Overall system risk assessment</Text>
        </View>
        
        <View style={styles.securityMetricCard}>
          <Text style={styles.metricName}>Threat Level</Text>
          <Text style={[
            styles.metricValue,
            { color: getThreatSeverityColor(securityMetrics.threatLevel) }
          ]}>
            {securityMetrics.threatLevel}
          </Text>
          <Text style={styles.metricDescription}>Current threat assessment level</Text>
        </View>
        
        <View style={styles.securityMetricCard}>
          <Text style={styles.metricName}>Behavior Score</Text>
          <Text style={[
            styles.metricValue,
            { color: getThreatSeverityColor(securityMetrics.threatLevel) }
          ]}>
            {Math.round(securityMetrics.behaviorScore * 100)}%
          </Text>
          <Text style={styles.metricDescription}>User behavior analysis score</Text>
        </View>
      </View>

      {/* Recent Critical Threats */}
      <View style={styles.recentThreatsSection}>
        <Text style={styles.sectionTitle}>Critical Threats (Last 24h)</Text>
        {threats
          .filter(t => t.severity === 'critical' || t.severity === 'high')
          .slice(0, 3)
          .map(threat => (
            <TouchableOpacity
              key={threat.id}
              style={styles.threatPreviewCard}
              onPress={() => {
                setSelectedThreat(threat);
                setShowThreatModal(true);
              }}
            >
              <View style={styles.threatPreviewHeader}>
                <Text style={styles.threatPreviewTitle}>{threat.anomalyType}</Text>
                <View style={[
                  styles.severityBadge,
                  { backgroundColor: getThreatSeverityColor(threat.severity) }
                ]}>
                  <Text style={styles.badgeText}>{threat.severity.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.threatPreviewDescription}>
                {threat.description}
              </Text>
              <Text style={styles.threatPreviewTime}>
                {new Date(threat.timestamp).toLocaleString()}
              </Text>
            </TouchableOpacity>
          ))}
      </View>

      {/* Active Alerts */}
      <View style={styles.alertsSection}>
        <Text style={styles.sectionTitle}>Active Security Alerts</Text>
        {alerts
          .filter(a => !a.falsePositive)
          .slice(0, 5)
          .map(alert => (
            <TouchableOpacity
              key={alert.id}
              style={styles.alertPreviewCard}
              onPress={() => {
                setSelectedAlert(alert);
                setShowAlertModal(true);
              }}
            >
              <View style={styles.alertPreviewHeader}>
                <Text style={styles.alertPreviewTitle}>{alert.anomalyType}</Text>
                <View style={[
                  styles.alertTypeBadge,
                  { backgroundColor: getAlertTypeColor(alert.anomalyType) }
                ]}>
                  <Text style={styles.badgeText}>{alert.anomalyType.replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.alertPreviewMessage}>{alert.description}</Text>
              <View style={styles.alertPreviewFooter}>
                <Text style={styles.alertPreviewPriority}>
                  Severity: {alert.severity}
                </Text>
                <Text style={styles.alertPreviewTime}>
                  {new Date(alert.timestamp).toLocaleString()}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
      </View>
    </ScrollView>
  );

  const renderThreatsView = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Security Threats</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
        >
          <Text style={styles.refreshButtonText}>🔄 Scan</Text>
        </TouchableOpacity>
      </View>

      {threats.map(threat => (
        <TouchableOpacity
          key={threat.id}
          style={styles.threatCard}
          onPress={() => {
            setSelectedThreat(threat);
            setShowThreatModal(true);
          }}
        >
          <View style={styles.threatHeader}>
            <Text style={styles.threatTitle}>{threat.anomalyType}</Text>
            <View style={[
              styles.severityBadge,
              { backgroundColor: getThreatSeverityColor(threat.severity) }
            ]}>
              <Text style={styles.badgeText}>{threat.severity.toUpperCase()}</Text>
            </View>
          </View>

          <Text style={styles.threatDescription}>{threat.description}</Text>
          
          <View style={styles.threatDetails}>
            <Text style={styles.threatDetailText}>
              <Text style={styles.label}>Entity:</Text> {threat.entityId}
            </Text>
            <Text style={styles.threatDetailText}>
              <Text style={styles.label}>Type:</Text> {threat.entityType}
            </Text>
            <Text style={styles.threatDetailText}>
              <Text style={styles.label}>Risk Score:</Text> {threat.riskScore}
            </Text>
          </View>

          <View style={styles.threatFooter}>
            <Text style={styles.threatTime}>
              Detected: {new Date(threat.timestamp).toLocaleString()}
            </Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: threat.investigationStatus === 'open' ? '#f44336' : '#4CAF50' }
            ]}>
              <Text style={styles.badgeText}>{threat.investigationStatus.toUpperCase()}</Text>
            </View>
          </View>

          {threat.mitigationSteps.length > 0 && (
            <View style={styles.mitigationSection}>
              <Text style={styles.mitigationTitle}>Mitigation Steps:</Text>
              {threat.mitigationSteps.slice(0, 2).map((step, index) => (
                <Text key={index} style={styles.mitigationStep}>• {step}</Text>
              ))}
            </View>
          )}
        </TouchableOpacity>
      ))}

      {threats.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No active threats detected</Text>
          <Text style={styles.emptySubtext}>System is secure</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderBehaviorAnalysis = () => (
    <ScrollView style={styles.contentContainer}>
      <Text style={styles.sectionTitle}>Behavioral Analysis</Text>

      {behaviorAnalysis.map(analysis => (
        <View key={analysis.id} style={styles.behaviorCard}>
          <View style={styles.behaviorHeader}>
            <Text style={styles.behaviorUser}>{analysis.userId}</Text>
            <View style={[
              styles.riskBadge,
              { backgroundColor: getThreatSeverityColor(analysis.riskScore > 80 ? 'critical' : analysis.riskScore > 60 ? 'high' : 'medium') }
            ]}>
              <Text style={styles.badgeText}>Risk: {analysis.riskScore}%</Text>
            </View>
          </View>

          <View style={styles.behaviorMetrics}>
            <View style={styles.behaviorMetric}>
              <Text style={styles.behaviorMetricLabel}>Login Attempts</Text>
              <Text style={styles.behaviorMetricValue}>{analysis.loginAttempts}</Text>
            </View>
            <View style={styles.behaviorMetric}>
              <Text style={styles.behaviorMetricLabel}>Access Violations</Text>
              <Text style={styles.behaviorMetricValue}>{analysis.accessViolations}</Text>
            </View>
            <View style={styles.behaviorMetric}>
              <Text style={styles.behaviorMetricLabel}>Data Access</Text>
              <Text style={styles.behaviorMetricValue}>{analysis.dataAccessed}GB</Text>
            </View>
          </View>

          {analysis.anomalies.length > 0 && (
            <View style={styles.anomaliesSection}>
              <Text style={styles.anomaliesTitle}>Detected Anomalies:</Text>
              {analysis.anomalies.map((anomaly, index) => (
                <Text key={index} style={styles.anomalyItem}>• {anomaly}</Text>
              ))}
            </View>
          )}

          <Text style={styles.behaviorTime}>
            Analysis Period: {new Date(analysis.analysisStart).toLocaleDateString()} - {new Date(analysis.analysisEnd).toLocaleDateString()}
          </Text>
        </View>
      ))}

      {behaviorAnalysis.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No behavioral analysis data</Text>
          <Text style={styles.emptySubtext}>Analysis will appear as data is collected</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderAccessLogs = () => (
    <ScrollView style={styles.contentContainer}>
      <Text style={styles.sectionTitle}>System Access Logs</Text>

      {accessLogs.map(log => (
        <View key={log.id} style={styles.accessCard}>
          <View style={styles.accessHeader}>
            <Text style={styles.accessUser}>{log.userId}</Text>
            <View style={[
              styles.accessStatusBadge,
              { backgroundColor: log.success ? '#4CAF50' : '#f44336' }
            ]}>
              <Text style={styles.badgeText}>
                {log.success ? 'SUCCESS' : 'FAILED'}
              </Text>
            </View>
          </View>

          <Text style={styles.accessAction}>{log.action}</Text>
          <Text style={styles.accessResource}>Resource: {log.resource}</Text>
          
          <View style={styles.accessDetails}>
            <Text style={styles.accessDetailText}>
              <Text style={styles.label}>IP:</Text> {log.ipAddress}
            </Text>
            <Text style={styles.accessDetailText}>
              <Text style={styles.label}>Location:</Text> {log.location}
            </Text>
          </View>

          <Text style={styles.accessTime}>
            {new Date(log.timestamp).toLocaleString()}
          </Text>

          {!log.success && (
            <View style={styles.failureReason}>
              <Text style={styles.failureReasonText}>
                Failure Reason: {log.failureReason}
              </Text>
            </View>
          )}
        </View>
      ))}

      {accessLogs.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No access logs available</Text>
          <Text style={styles.emptySubtext}>Logs will appear as users access the system</Text>
        </View>
      )}
    </ScrollView>
  );

  if (!isMonitoring) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Security monitoring is inactive...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>UEBA Security Monitor</Text>
        <Text style={styles.subtitle}>
          User & Entity Behavior Analytics • Threat Detection • Access Control
        </Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
          onPress={() => setActiveTab('dashboard')}
        >
          <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>
            🏠 Dashboard
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'threats' && styles.activeTab]}
          onPress={() => setActiveTab('threats')}
        >
          <Text style={[styles.tabText, activeTab === 'threats' && styles.activeTabText]}>
            🚨 Threats ({threats.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'behavior' && styles.activeTab]}
          onPress={() => setActiveTab('behavior')}
        >
          <Text style={[styles.tabText, activeTab === 'behavior' && styles.activeTabText]}>
            👤 Behavior
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'access' && styles.activeTab]}
          onPress={() => setActiveTab('access')}
        >
          <Text style={[styles.tabText, activeTab === 'access' && styles.activeTabText]}>
            🔐 Access
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'dashboard' && renderSecurityDashboard()}
      {activeTab === 'threats' && renderThreatsView()}
      {activeTab === 'behavior' && renderBehaviorAnalysis()}
      {activeTab === 'access' && renderAccessLogs()}

      {/* Threat Details Modal */}
      <Modal
        visible={showThreatModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowThreatModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedThreat && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedThreat.anomalyType}</Text>
                  <View style={[
                    styles.severityBadge,
                    { backgroundColor: getThreatSeverityColor(selectedThreat.severity) }
                  ]}>
                    <Text style={styles.badgeText}>{selectedThreat.severity.toUpperCase()}</Text>
                  </View>
                </View>

                <ScrollView style={styles.modalScrollContent}>
                  <Text style={styles.modalDescription}>{selectedThreat.description}</Text>
                  
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Threat Details</Text>
                    <Text style={styles.modalDetailText}>Entity ID: {selectedThreat.entityId}</Text>
                    <Text style={styles.modalDetailText}>Entity Type: {selectedThreat.entityType}</Text>
                    <Text style={styles.modalDetailText}>Risk Score: {selectedThreat.riskScore}</Text>
                    <Text style={styles.modalDetailText}>Investigation: {selectedThreat.investigationStatus}</Text>
                  </View>

                  {selectedThreat.mitigationSteps.length > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Mitigation Steps</Text>
                      {selectedThreat.mitigationSteps.map((step, index) => (
                        <Text key={index} style={styles.modalMitigationStep}>
                          {index + 1}. {step}
                        </Text>
                      ))}
                    </View>
                  )}
                </ScrollView>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setShowThreatModal(false)}
                  >
                    <Text style={styles.modalCloseButtonText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalActionButton}
                    onPress={() => {
                      handleBlockThreat(selectedThreat.id);
                      setShowThreatModal(false);
                    }}
                  >
                    <Text style={styles.modalActionButtonText}>Block Threat</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Alert Details Modal */}
      <Modal
        visible={showAlertModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAlertModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAlert && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedAlert.anomalyType}</Text>
                  <View style={[
                    styles.alertTypeBadge,
                    { backgroundColor: getAlertTypeColor(selectedAlert.anomalyType) }
                  ]}>
                    <Text style={styles.badgeText}>{selectedAlert.anomalyType.replace('_', ' ').toUpperCase()}</Text>
                  </View>
                </View>

                <ScrollView style={styles.modalScrollContent}>
                  <Text style={styles.modalDescription}>{selectedAlert.description}</Text>
                  
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Alert Details</Text>
                    <Text style={styles.modalDetailText}>Severity: {selectedAlert.severity}</Text>
                    <Text style={styles.modalDetailText}>
                      Triggered: {new Date(selectedAlert.timestamp).toLocaleString()}
                    </Text>
                    <Text style={styles.modalDetailText}>
                      Entity: {selectedAlert.entityId}
                    </Text>
                  </View>
                </ScrollView>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setShowAlertModal(false)}
                  >
                    <Text style={styles.modalCloseButtonText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalActionButton, { backgroundColor: '#4CAF50' }]}
                    onPress={() => {
                      handleAcknowledgeAlert(selectedAlert.id);
                      setShowAlertModal(false);
                    }}
                  >
                    <Text style={styles.modalActionButtonText}>Acknowledge</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#E91E63',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#E91E63',
  },
  tabText: {
    fontSize: 11,
    color: '#666',
  },
  activeTabText: {
    color: '#E91E63',
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  securityMetricCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  metricName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  metricDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  riskIndicator: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    marginBottom: 8,
  },
  riskBar: {
    height: '100%',
    borderRadius: 3,
  },
  riskLevel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  refreshButton: {
    backgroundColor: '#E91E63',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  recentThreatsSection: {
    marginBottom: 20,
  },
  threatPreviewCard: {
    backgroundColor: 'white',
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  threatPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  threatPreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  threatPreviewDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  threatPreviewTime: {
    fontSize: 10,
    color: '#999',
  },
  alertsSection: {
    marginBottom: 20,
  },
  alertPreviewCard: {
    backgroundColor: 'white',
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  alertPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  alertPreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  alertPreviewMessage: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  alertPreviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertPreviewPriority: {
    fontSize: 10,
    color: '#666',
  },
  alertPreviewTime: {
    fontSize: 10,
    color: '#999',
  },
  threatCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  threatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  threatTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  threatDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  threatDetails: {
    marginBottom: 12,
  },
  threatDetailText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  label: {
    fontWeight: '600',
    color: '#333',
  },
  threatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  threatTime: {
    fontSize: 12,
    color: '#999',
  },
  mitigationSection: {
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 4,
  },
  mitigationTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  mitigationStep: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  behaviorCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  behaviorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  behaviorUser: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  behaviorMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  behaviorMetric: {
    alignItems: 'center',
    flex: 1,
  },
  behaviorMetricLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  behaviorMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  anomaliesSection: {
    backgroundColor: '#fff3e0',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  anomaliesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  anomalyItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  behaviorTime: {
    fontSize: 12,
    color: '#999',
  },
  accessCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  accessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  accessUser: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  accessStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  accessAction: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  accessResource: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  accessDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  accessDetailText: {
    fontSize: 12,
    color: '#666',
  },
  accessTime: {
    fontSize: 12,
    color: '#999',
  },
  failureReason: {
    backgroundColor: '#ffebee',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  failureReasonText: {
    fontSize: 12,
    color: '#f44336',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  alertTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 0,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  modalScrollContent: {
    maxHeight: 400,
    padding: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  modalSection: {
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  modalDetailText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  modalMitigationStep: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    paddingLeft: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  modalCloseButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  modalCloseButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalActionButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  modalActionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});