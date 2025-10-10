// Predictive Maintenance Card - AI-driven maintenance predictions and recommendations
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import { usePredictiveModels } from '../hooks/usePredictiveModels';
import { useSchedulingAgent } from '../hooks/useSchedulingAgent';
import { MaintenanceSeverity, ServiceType, UrgencyLevel, Vehicle } from '../types';

const { width } = Dimensions.get('window');

interface PredictionCardProps {
  vehicleId: string;
  component: string;
  failureProbability: number;
  daysUntilFailure: number;
  severity: MaintenanceSeverity;
  confidenceScore: number;
  recommendedAction: string;
  costEstimate: number;
  onSchedule: () => void;
  onDismiss: () => void;
}

const PredictionCard: React.FC<PredictionCardProps> = ({
  vehicleId,
  component,
  failureProbability,
  daysUntilFailure,
  severity,
  confidenceScore,
  recommendedAction,
  costEstimate,
  onSchedule,
  onDismiss,
}) => {
  const getSeverityColor = (severity: MaintenanceSeverity) => {
    switch (severity) {
      case MaintenanceSeverity.CRITICAL: return '#D32F2F';
      case MaintenanceSeverity.HIGH: return '#F57C00';
      case MaintenanceSeverity.MEDIUM: return '#FBC02D';
      case MaintenanceSeverity.LOW: return '#388E3C';
      default: return '#757575';
    }
  };

  const getSeverityLabel = (severity: MaintenanceSeverity) => {
    return severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase();
  };

  const getPriorityIcon = (severity: MaintenanceSeverity) => {
    switch (severity) {
      case MaintenanceSeverity.CRITICAL: return '🚨';
      case MaintenanceSeverity.HIGH: return '⚠️';
      case MaintenanceSeverity.MEDIUM: return '⚡';
      case MaintenanceSeverity.LOW: return '🔧';
      default: return '📋';
    }
  };

  const getUrgencyText = (days: number) => {
    if (days <= 7) return 'Immediate attention required';
    if (days <= 14) return 'Schedule within 2 weeks';
    if (days <= 30) return 'Schedule within next month';
    return 'Monitor and plan ahead';
  };

  return (
    <View style={[styles.predictionCard, { borderLeftColor: getSeverityColor(severity) }]}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.priorityIcon}>{getPriorityIcon(severity)}</Text>
          <View>
            <Text style={styles.vehicleId}>Vehicle {vehicleId}</Text>
            <Text style={styles.component}>{component}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(severity) }]}>
            <Text style={styles.severityText}>{getSeverityLabel(severity)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.predictionMetrics}>
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Failure Probability</Text>
            <Text style={[styles.metricValue, { color: getSeverityColor(severity) }]}>
              {(failureProbability * 100).toFixed(1)}%
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Predicted Timeframe</Text>
            <Text style={styles.metricValue}>{daysUntilFailure} days</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>AI Confidence</Text>
            <Text style={styles.metricValue}>{(confidenceScore * 100).toFixed(0)}%</Text>
          </View>
        </View>
      </View>

      <View style={styles.recommendationSection}>
        <Text style={styles.sectionTitle}>AI Recommendation</Text>
        <Text style={styles.recommendationText}>{recommendedAction}</Text>
        <Text style={styles.urgencyText}>{getUrgencyText(daysUntilFailure)}</Text>
      </View>

      <View style={styles.costSection}>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Estimated Cost:</Text>
          <Text style={styles.costValue}>${costEstimate.toLocaleString()}</Text>
        </View>
        <Text style={styles.savingsNote}>
          Early intervention could save up to ${Math.round(costEstimate * 0.4).toLocaleString()}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.scheduleButton} onPress={onSchedule}>
          <Text style={styles.scheduleButtonText}>Schedule Maintenance</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
          <Text style={styles.dismissButtonText}>Dismiss</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

interface MaintenanceInsightProps {
  title: string;
  value: string | number;
  trend: 'up' | 'down' | 'stable';
  description: string;
}

const MaintenanceInsight: React.FC<MaintenanceInsightProps> = ({
  title,
  value,
  trend,
  description,
}) => {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
      default: return '📊';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#F44336';
      case 'down': return '#4CAF50';
      case 'stable': return '#FF9800';
      default: return '#757575';
    }
  };

  return (
    <View style={styles.insightCard}>
      <View style={styles.insightHeader}>
        <Text style={styles.insightTitle}>{title}</Text>
        <Text style={styles.trendIcon}>{getTrendIcon(trend)}</Text>
      </View>
      <Text style={[styles.insightValue, { color: getTrendColor(trend) }]}>{value}</Text>
      <Text style={styles.insightDescription}>{description}</Text>
    </View>
  );
};

export const PredictiveMaintenanceCard: React.FC = () => {
  const {
    isTraining,
    modelAccuracy,
    failurePatterns,
    generatePredictions,
    trainModel,
  } = usePredictiveModels();

  const {
    isScheduling,
    activeAppointments,
    scheduleAppointment,
  } = useSchedulingAgent();

  const [predictions, setPredictions] = useState<any[]>([]);
  const [selectedPrediction, setSelectedPrediction] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<MaintenanceSeverity | 'all'>('all');

  // Generate mock predictions based on failure patterns
  useEffect(() => {
    const mockPredictions = failurePatterns.map((pattern, index) => ({
      id: `pred_${index}`,
      vehicleId: `VH-${String(index + 1).padStart(3, '0')}`,
      component: pattern.component,
      failureProbability: pattern.confidence,
      daysUntilFailure: Math.floor(pattern.avgTimeToFailure),
      severity: pattern.confidence > 0.8 ? MaintenanceSeverity.CRITICAL :
               pattern.confidence > 0.6 ? MaintenanceSeverity.HIGH :
               pattern.confidence > 0.4 ? MaintenanceSeverity.MEDIUM : MaintenanceSeverity.LOW,
      confidenceScore: pattern.confidence,
      recommendedAction: `Replace ${pattern.component} before failure occurs. Preventive maintenance recommended.`,
      costEstimate: Math.round(1000 + (pattern.confidence * 2000) + Math.random() * 1000),
      lastUpdated: new Date(),
    }));
    setPredictions(mockPredictions);
  }, [failurePatterns]);

  const handleScheduleMaintenance = async (prediction: any) => {
    try {
      setSelectedPrediction(prediction);
      setModalVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule maintenance appointment');
    }
  };

  const confirmSchedule = async () => {
    if (!selectedPrediction) return;
    
    try {
      // Create mock vehicle and prediction objects for scheduling
      const mockVehicle = {
        id: selectedPrediction.vehicleId,
        currentLocation: { latitude: 40.7128, longitude: -74.0060 },
      } as Vehicle;

      const mockPredictions = [{
        id: selectedPrediction.id,
        vehicleId: selectedPrediction.vehicleId,
        type: selectedPrediction.component,
        severity: selectedPrediction.severity,
        description: selectedPrediction.recommendedAction,
        probability: selectedPrediction.failureProbability,
      }] as any[];

      const schedulingOptions = {
        preferredDate: new Date(Date.now() + selectedPrediction.daysUntilFailure * 24 * 60 * 60 * 1000),
        estimatedDuration: 120, // 2 hours
        urgencyLevel: selectedPrediction.severity === MaintenanceSeverity.CRITICAL ? UrgencyLevel.IMMEDIATE :
                     selectedPrediction.severity === MaintenanceSeverity.HIGH ? UrgencyLevel.URGENT :
                     UrgencyLevel.LOW,
        requiredServices: [selectedPrediction.component],
      };

      await scheduleAppointment(mockVehicle, mockPredictions, schedulingOptions);

      Alert.alert(
        'Maintenance Scheduled',
        `Appointment scheduled for ${selectedPrediction.component} maintenance on Vehicle ${selectedPrediction.vehicleId}`
      );
      
      setModalVisible(false);
      setSelectedPrediction(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule maintenance appointment');
    }
  };

  const dismissPrediction = (predictionId: string) => {
    setPredictions(prev => prev.filter(p => p.id !== predictionId));
  };

  const filteredPredictions = predictions.filter(p => 
    filterSeverity === 'all' || p.severity === filterSeverity
  );

  const insights: Array<{
    title: string;
    value: string | number;
    trend: 'up' | 'down' | 'stable';
    description: string;
  }> = [
    {
      title: 'Model Accuracy',
      value: `${(modelAccuracy * 100).toFixed(1)}%`,
      trend: (modelAccuracy > 0.85 ? 'up' : 'down'),
      description: 'Current AI prediction accuracy',
    },
    {
      title: 'Critical Predictions',
      value: predictions.filter(p => p.severity === MaintenanceSeverity.CRITICAL).length,
      trend: (predictions.filter(p => p.severity === MaintenanceSeverity.CRITICAL).length > 2 ? 'up' : 'stable'),
      description: 'Vehicles requiring immediate attention',
    },
    {
      title: 'Avg. Prediction Window',
      value: `${Math.round(predictions.reduce((acc, p) => acc + p.daysUntilFailure, 0) / predictions.length || 0)} days`,
      trend: 'stable',
      description: 'Average time before predicted failure',
    },
    {
      title: 'Cost Savings',
      value: `$${Math.round(predictions.reduce((acc, p) => acc + p.costEstimate * 0.4, 0)).toLocaleString()}`,
      trend: 'down',
      description: 'Potential savings with preventive maintenance',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Predictive Maintenance AI</Text>
        <Text style={styles.subtitle}>
          {predictions.length} predictions • {modelAccuracy > 0 ? `${(modelAccuracy * 100).toFixed(1)}% accuracy` : 'Training...'}
        </Text>
      </View>

      {/* Insights Section */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.insightsScroll}>
        {insights.map((insight, index) => (
          <MaintenanceInsight
            key={index}
            title={insight.title}
            value={insight.value}
            trend={insight.trend}
            description={insight.description}
          />
        ))}
      </ScrollView>

      {/* Filter Section */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filter by Severity:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(['all', MaintenanceSeverity.CRITICAL, MaintenanceSeverity.HIGH, MaintenanceSeverity.MEDIUM, MaintenanceSeverity.LOW] as const).map((severity) => (
            <TouchableOpacity
              key={severity}
              style={[
                styles.filterButton,
                filterSeverity === severity && styles.activeFilterButton
              ]}
              onPress={() => setFilterSeverity(severity)}
            >
              <Text style={[
                styles.filterButtonText,
                filterSeverity === severity && styles.activeFilterButtonText
              ]}>
                {severity === 'all' ? 'All' : severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Predictions List */}
      <ScrollView style={styles.predictionsScroll}>
        {filteredPredictions.map((prediction) => (
          <PredictionCard
            key={prediction.id}
            vehicleId={prediction.vehicleId}
            component={prediction.component}
            failureProbability={prediction.failureProbability}
            daysUntilFailure={prediction.daysUntilFailure}
            severity={prediction.severity}
            confidenceScore={prediction.confidenceScore}
            recommendedAction={prediction.recommendedAction}
            costEstimate={prediction.costEstimate}
            onSchedule={() => handleScheduleMaintenance(prediction)}
            onDismiss={() => dismissPrediction(prediction.id)}
          />
        ))}
      </ScrollView>

      {/* Schedule Confirmation Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Schedule Maintenance</Text>
            {selectedPrediction && (
              <>
                <Text style={styles.modalText}>
                  Vehicle: {selectedPrediction.vehicleId}
                </Text>
                <Text style={styles.modalText}>
                  Component: {selectedPrediction.component}
                </Text>
                <Text style={styles.modalText}>
                  Estimated Cost: ${selectedPrediction.costEstimate.toLocaleString()}
                </Text>
                <Text style={styles.modalText}>
                  Urgency: {selectedPrediction.severity}
                </Text>
              </>
            )}
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={confirmSchedule}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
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
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  insightsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  insightCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 140,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 12,
    color: '#757575',
    fontWeight: '600',
  },
  trendIcon: {
    fontSize: 16,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
  },
  filterSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: '#1976D2',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  activeFilterButtonText: {
    color: 'white',
  },
  predictionsScroll: {
    flex: 1,
    paddingHorizontal: 16,
  },
  predictionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  vehicleId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  component: {
    fontSize: 14,
    color: '#666',
  },
  headerRight: {},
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
  predictionMetrics: {
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  recommendationSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  urgencyText: {
    fontSize: 12,
    color: '#F57C00',
    fontWeight: '600',
  },
  costSection: {
    marginBottom: 16,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  costLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  costValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  savingsNote: {
    fontSize: 12,
    color: '#4CAF50',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scheduleButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.6,
  },
  scheduleButtonText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
  dismissButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.35,
  },
  dismissButtonText: {
    color: '#666',
    fontWeight: '600',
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
    borderRadius: 12,
    padding: 20,
    width: width * 0.85,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalCancelButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.4,
  },
  modalCancelText: {
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },
  modalConfirmButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 0.55,
  },
  modalConfirmText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
});