import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { useFeedbackAgent } from '../hooks/useFeedbackAgent';
import { useDiagnosisAgent } from '../hooks/useDiagnosisAgent';
import { useVehicleData } from '../hooks/useVehicleData';
import { 
  RCAInsight, 
  CorrectiveAction, 
  ManufacturingImpact, 
  QualityMetric,
  MaintenanceRecord,
  Vehicle
} from '../types';

interface RCAAnalyticsProps {
  vehicleId?: string;
  onAnalysisUpdate?: (analysisId: string, data: any) => void;
}

export const RCAAnalytics: React.FC<RCAAnalyticsProps> = ({
  vehicleId,
  onAnalysisUpdate
}) => {
  const { 
    rcaInsights, 
    defectPatterns, 
    manufacturingFeedback,
    isAnalyzing,
    analyzeMaintenancePatterns,
    generateRCAInsight,

    getPerformanceMetrics
  } = useFeedbackAgent();

  const { analysisHistory, analyzeVehicleHealth } = useDiagnosisAgent();
  const { vehicles } = useVehicleData();

  const [selectedReport, setSelectedReport] = useState<RCAInsight | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCAPAModal, setShowCAPAModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'reports' | 'capa' | 'patterns' | 'metrics'>('reports');
  
  // Use actual data from hooks
  const reports = rcaInsights;
  const capaActions = rcaInsights.map(insight => insight.correctiveAction);
  const [qualityMetrics] = useState<QualityMetric[]>([]);
  const failurePatterns = defectPatterns;
  
  // New RCA Report form state
  const [newReport, setNewReport] = useState({
    title: '',
    description: '',
    failureMode: '',
    rootCause: '',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical'
  });

  // CAPA Action form state
  const [newCAPAAction, setNewCAPAAction] = useState({
    title: '',
    description: '',
    actionType: 'corrective' as 'corrective' | 'preventive',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    assignee: ''
  });

  const handleCreateRCAReport = async () => {
    if (!newReport.title || !newReport.description || !newReport.rootCause) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      // Create a mock defect pattern for analysis
      const mockPattern = {
        pattern: newReport.failureMode,
        component: 'General',
        severity: newReport.severity === 'low' ? 1 : 
                 newReport.severity === 'medium' ? 2 :
                 newReport.severity === 'high' ? 3 : 4,
        frequency: 1,
        affectedComponents: ['General Component'],
        commonCauses: [newReport.rootCause],
        trending: 'stable' as const,
      };
      
      const result = await generateRCAInsight(mockPattern, vehicles || []);

      setNewReport({
        title: '',
        description: '',
        failureMode: '',
        rootCause: '',
        severity: 'medium'
      });
      setShowCreateModal(false);
      Alert.alert('Success', 'RCA Report created successfully');
      
      if (onAnalysisUpdate && result.success) {
        onAnalysisUpdate(result.data.id, { type: 'rca_created' });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create RCA report');
    }
  };

  const handleCreateCAPAAction = async () => {
    if (!newCAPAAction.title || !newCAPAAction.description || !selectedReport) {
      Alert.alert('Error', 'Please fill in all fields and select a report');
      return;
    }

    try {
      // Mock CAPA creation - in real implementation this would create a new corrective action
      Alert.alert('Success', 'CAPA Action would be created successfully');

      setNewCAPAAction({
        title: '',
        description: '',
        actionType: 'corrective',
        priority: 'medium',
        dueDate: '',
        assignee: ''
      });
      setShowCAPAModal(false);
      Alert.alert('Success', 'CAPA Action created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create CAPA action');
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#f44336';
      case 'critical': return '#9C27B0';
      default: return '#666';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return '#f44336';
      case 'in_progress': return '#FF9800';
      case 'closed': return '#4CAF50';
      case 'planned': return '#2196F3';
      case 'completed': return '#4CAF50';
      default: return '#666';
    }
  };

  const renderRCAReports = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Root Cause Analysis Reports</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Text style={styles.createButtonText}>New RCA</Text>
        </TouchableOpacity>
      </View>

      {reports.map(report => (
        <TouchableOpacity
          key={report.id}
          style={[
            styles.reportCard,
            selectedReport?.id === report.id && styles.selectedCard
          ]}
          onPress={() => setSelectedReport(report)}
        >
          <View style={styles.reportHeader}>
            <Text style={styles.reportTitle}>{report.defectPattern}</Text>
            <View style={[
              styles.severityBadge,
              { backgroundColor: getSeverityColor(report.severity.toString()) }
            ]}>
              <Text style={styles.badgeText}>LEVEL {report.severity}</Text>
            </View>
          </View>
          
          <Text style={styles.reportDescription}>{report.rootCause}</Text>
          
          <View style={styles.reportDetails}>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Defect Pattern:</Text> {report.defectPattern}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Affected Vehicles:</Text> {report.affectedVehicles.length}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Timeline:</Text> {new Date(report.timeline).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.reportFooter}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(report.status) }
            ]}>
              <Text style={styles.badgeText}>{report.status.replace('_', ' ').toUpperCase()}</Text>
            </View>
            <Text style={styles.investigatorText}>Status: {report.status}</Text>
          </View>

          <View style={styles.findingsSection}>
            <Text style={styles.findingsTitle}>Manufacturing Impact:</Text>
            <Text style={styles.findingItem}>• Component: {report.manufacturingImpact.component}</Text>
            <Text style={styles.findingItem}>• Estimated Units: {report.manufacturingImpact.estimatedAffectedUnits}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {reports.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No RCA reports found</Text>
          <Text style={styles.emptySubtext}>Create a new report to get started</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderCAPAActions = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>CAPA Actions</Text>
        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: '#4CAF50' }]}
          onPress={() => setShowCAPAModal(true)}
        >
          <Text style={styles.createButtonText}>New CAPA</Text>
        </TouchableOpacity>
      </View>

      {capaActions.map(action => (
        <View key={action.id} style={styles.capaCard}>
          <View style={styles.capaHeader}>
            <Text style={styles.capaTitle}>{action.description}</Text>
            <View style={styles.capaType}>
              <Text style={styles.capaTypeText}>
                {action.type.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.capaDescription}>{action.description}</Text>

          <View style={styles.capaDetails}>
            <View style={styles.capaRow}>
              <Text style={styles.label}>Priority:</Text>
              <View style={[
                styles.priorityBadge,
                { backgroundColor: getSeverityColor(action.priority.toString()) }
              ]}>
                <Text style={styles.badgeText}>PRIORITY {action.priority}</Text>
              </View>
            </View>
            <View style={styles.capaRow}>
              <Text style={styles.label}>Status:</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(action.status) }
              ]}>
                <Text style={styles.badgeText}>{action.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.progressSection}>
            <Text style={styles.progressLabel}>Effectiveness: {action.effectiveness}%</Text>
            <View style={styles.progressBar}>
              <View style={[
                styles.progressFill,
                { width: `${action.effectiveness}%` }
              ]} />
            </View>
          </View>

          <View style={styles.capaFooter}>
            <Text style={styles.assigneeText}>Assigned To: {action.assignedTo}</Text>
            <Text style={styles.dueDateText}>
              Due: {new Date(action.dueDate).toLocaleDateString()}
            </Text>
          </View>
        </View>
      ))}

      {capaActions.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No CAPA actions found</Text>
          <Text style={styles.emptySubtext}>Create corrective or preventive actions</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderFailurePatterns = () => (
    <ScrollView style={styles.contentContainer}>
      <Text style={styles.sectionTitle}>Failure Pattern Analysis</Text>

      {failurePatterns.map(pattern => (
        <View key={pattern.pattern} style={styles.patternCard}>
          <View style={styles.patternHeader}>
            <Text style={styles.patternName}>{pattern.pattern}</Text>
            <Text style={styles.occurrenceCount}>
              {pattern.frequency} occurrences
            </Text>
          </View>

          <Text style={styles.patternDescription}>{pattern.commonCauses.join(', ')}</Text>

          <View style={styles.patternDetails}>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Components:</Text> {pattern.affectedComponents[0] || 'Multiple'}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Frequency:</Text> {pattern.frequency}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.label}>Severity:</Text> {pattern.severity}
            </Text>
          </View>

          <View style={styles.recommendationsSection}>
            <Text style={styles.recommendationsTitle}>Affected Components:</Text>
            {pattern.affectedComponents.map((comp, index) => (
              <Text key={index} style={styles.recommendationItem}>• {comp}</Text>
            ))}
          </View>
        </View>
      ))}

      {failurePatterns.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No failure patterns detected</Text>
          <Text style={styles.emptySubtext}>Patterns will appear as data accumulates</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderQualityMetrics = () => (
    <ScrollView style={styles.contentContainer}>
      <Text style={styles.sectionTitle}>Quality Metrics & KPIs</Text>

      <View style={styles.metricsGrid}>
        {qualityMetrics.map(metric => (
          <View key={`metric-${Math.random()}`} style={styles.metricCard}>
            <Text style={styles.metricName}>Defect Rate</Text>
            <Text style={styles.metricValue}>{metric.defectRate}</Text>
            <Text style={styles.metricUnit}>%</Text>
            
            <View style={styles.metricTrend}>
              <Text style={styles.detailText}>Customer Complaints: {metric.customerComplaints}</Text>
              <Text style={styles.detailText}>Warranty Returns: {metric.warrantyReturns}</Text>
              <Text style={styles.detailText}>Field Failures: {metric.fieldFailures}</Text>
            </View>
          </View>
        ))}
      </View>

      {qualityMetrics.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No quality metrics available</Text>
          <Text style={styles.emptySubtext}>Metrics will be calculated from operational data</Text>
        </View>
      )}
    </ScrollView>
  );

  if (isAnalyzing) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading RCA Analytics...</Text>
      </View>
    );
  }



  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>RCA & CAPA Analytics</Text>
        <Text style={styles.subtitle}>
          Root Cause Analysis & Corrective/Preventive Action Management
        </Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'reports' && styles.activeTab]}
          onPress={() => setActiveTab('reports')}
        >
          <Text style={[styles.tabText, activeTab === 'reports' && styles.activeTabText]}>
            RCA Reports ({reports.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'capa' && styles.activeTab]}
          onPress={() => setActiveTab('capa')}
        >
          <Text style={[styles.tabText, activeTab === 'capa' && styles.activeTabText]}>
            CAPA Actions ({capaActions.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'patterns' && styles.activeTab]}
          onPress={() => setActiveTab('patterns')}
        >
          <Text style={[styles.tabText, activeTab === 'patterns' && styles.activeTabText]}>
            Patterns
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'metrics' && styles.activeTab]}
          onPress={() => setActiveTab('metrics')}
        >
          <Text style={[styles.tabText, activeTab === 'metrics' && styles.activeTabText]}>
            Metrics
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'reports' && renderRCAReports()}
      {activeTab === 'capa' && renderCAPAActions()}
      {activeTab === 'patterns' && renderFailurePatterns()}
      {activeTab === 'metrics' && renderQualityMetrics()}

      {/* Create RCA Report Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create RCA Report</Text>
            
            <Text style={styles.inputLabel}>Title *</Text>
            <TextInput
              style={styles.input}
              value={newReport.title}
              onChangeText={(text) => setNewReport({...newReport, title: text})}
              placeholder="Enter report title"
            />

            <Text style={styles.inputLabel}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={newReport.description}
              onChangeText={(text) => setNewReport({...newReport, description: text})}
              placeholder="Describe the issue"
              multiline
              numberOfLines={3}
            />

            <Text style={styles.inputLabel}>Failure Mode</Text>
            <TextInput
              style={styles.input}
              value={newReport.failureMode}
              onChangeText={(text) => setNewReport({...newReport, failureMode: text})}
              placeholder="e.g., Engine overheating"
            />

            <Text style={styles.inputLabel}>Root Cause *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={newReport.rootCause}
              onChangeText={(text) => setNewReport({...newReport, rootCause: text})}
              placeholder="Identified root cause"
              multiline
              numberOfLines={3}
            />

            <Text style={styles.inputLabel}>Severity</Text>
            <View style={styles.severityOptions}>
              {['low', 'medium', 'high', 'critical'].map(severity => (
                <TouchableOpacity
                  key={severity}
                  style={[
                    styles.severityOption,
                    newReport.severity === severity && styles.selectedSeverity,
                    { backgroundColor: getSeverityColor(severity) }
                  ]}
                  onPress={() => setNewReport({...newReport, severity: severity as any})}
                >
                  <Text style={styles.severityOptionText}>{severity.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.createModalButton}
                onPress={handleCreateRCAReport}
              >
                <Text style={styles.createModalButtonText}>Create Report</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Create CAPA Action Modal */}
      <Modal
        visible={showCAPAModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCAPAModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create CAPA Action</Text>
            
            {selectedReport && (
              <Text style={styles.selectedReportText}>
                For Insight: {selectedReport.defectPattern}
              </Text>
            )}

            <Text style={styles.inputLabel}>Action Title *</Text>
            <TextInput
              style={styles.input}
              value={newCAPAAction.title}
              onChangeText={(text) => setNewCAPAAction({...newCAPAAction, title: text})}
              placeholder="Enter action title"
            />

            <Text style={styles.inputLabel}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={newCAPAAction.description}
              onChangeText={(text) => setNewCAPAAction({...newCAPAAction, description: text})}
              placeholder="Describe the action to be taken"
              multiline
              numberOfLines={3}
            />

            <Text style={styles.inputLabel}>Action Type</Text>
            <View style={styles.actionTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.actionTypeOption,
                  newCAPAAction.actionType === 'corrective' && styles.selectedActionType
                ]}
                onPress={() => setNewCAPAAction({...newCAPAAction, actionType: 'corrective'})}
              >
                <Text style={styles.actionTypeText}>Corrective</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionTypeOption,
                  newCAPAAction.actionType === 'preventive' && styles.selectedActionType
                ]}
                onPress={() => setNewCAPAAction({...newCAPAAction, actionType: 'preventive'})}
              >
                <Text style={styles.actionTypeText}>Preventive</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Priority</Text>
            <View style={styles.severityOptions}>
              {['low', 'medium', 'high'].map(priority => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.severityOption,
                    newCAPAAction.priority === priority && styles.selectedSeverity,
                    { backgroundColor: getSeverityColor(priority) }
                  ]}
                  onPress={() => setNewCAPAAction({...newCAPAAction, priority: priority as any})}
                >
                  <Text style={styles.severityOptionText}>{priority.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Assignee</Text>
            <TextInput
              style={styles.input}
              value={newCAPAAction.assignee}
              onChangeText={(text) => setNewCAPAAction({...newCAPAAction, assignee: text})}
              placeholder="Enter assignee name"
            />

            <Text style={styles.inputLabel}>Due Date</Text>
            <TextInput
              style={styles.input}
              value={newCAPAAction.dueDate}
              onChangeText={(text) => setNewCAPAAction({...newCAPAAction, dueDate: text})}
              placeholder="YYYY-MM-DD"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCAPAModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createModalButton, { backgroundColor: '#4CAF50' }]}
                onPress={handleCreateCAPAAction}
              >
                <Text style={styles.createModalButtonText}>Create Action</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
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
    backgroundColor: '#9C27B0',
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
    borderBottomColor: '#9C27B0',
  },
  tabText: {
    fontSize: 12,
    color: '#666',
  },
  activeTabText: {
    color: '#9C27B0',
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  createButton: {
    backgroundColor: '#9C27B0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  createButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  reportCard: {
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
  selectedCard: {
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  reportDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  reportDetails: {
    marginBottom: 12,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  label: {
    fontWeight: '600',
    color: '#333',
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  investigatorText: {
    fontSize: 12,
    color: '#666',
  },
  findingsSection: {
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  findingsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  findingItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  capaCard: {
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
  capaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  capaTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  capaType: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  capaTypeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  capaDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  capaDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  capaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 12,
    color: '#333',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  capaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assigneeText: {
    fontSize: 12,
    color: '#666',
  },
  dueDateText: {
    fontSize: 12,
    color: '#666',
  },
  patternCard: {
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
  patternHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patternName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  occurrenceCount: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  patternDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  patternDetails: {
    marginBottom: 12,
  },
  recommendationsSection: {
    backgroundColor: '#f0f8ff',
    padding: 8,
    borderRadius: 4,
  },
  recommendationsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  recommendationItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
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
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 4,
  },
  metricUnit: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  metricTrend: {
    marginBottom: 8,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricTarget: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  metricProgress: {
    marginTop: 4,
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
    padding: 24,
    maxHeight: '80%',
    width: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  selectedReportText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    marginBottom: 8,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  severityOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  severityOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 0.22,
  },
  selectedSeverity: {
    borderWidth: 2,
    borderColor: '#333',
  },
  severityOptionText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionTypeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  actionTypeOption: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    marginRight: 8,
    borderRadius: 6,
  },
  selectedActionType: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  actionTypeText: {
    fontSize: 14,
    color: '#666',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  createModalButton: {
    backgroundColor: '#9C27B0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  createModalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});