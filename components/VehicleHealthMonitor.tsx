// Vehicle Health Monitor - Real-time vehicle health tracking and predictive analytics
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
import { useVehicleData } from '../hooks/useVehicleData';
import { usePredictiveModels } from '../hooks/usePredictiveModels';
import { Vehicle, VehicleHealth, MaintenanceSeverity } from '../types';

const { width } = Dimensions.get('window');

interface VehicleCardProps {
  vehicle: Vehicle;
  health: VehicleHealth;
  onPress: () => void;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, health, onPress }) => {
  const getHealthColor = (score: number) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 75) return '#8BC34A';
    if (score >= 60) return '#FFC107';
    if (score >= 40) return '#FF9800';
    return '#F44336';
  };

  const getHealthStatus = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Poor';
    return 'Critical';
  };

  return (
    <TouchableOpacity style={styles.vehicleCard} onPress={onPress}>
      <View style={styles.vehicleHeader}>
        <Text style={styles.vehicleId}>{vehicle.id}</Text>
        <View style={styles.healthBadge}>
          <View
            style={[
              styles.healthIndicator,
              { backgroundColor: getHealthColor(health.overallScore) }
            ]}
          />
          <Text style={styles.healthScore}>{health.overallScore}%</Text>
        </View>
      </View>

      <Text style={styles.vehicleInfo}>
        {vehicle.make} {vehicle.model} ({vehicle.year})
      </Text>

      <Text style={styles.healthStatus}>
        Status: {getHealthStatus(health.overallScore)}
      </Text>

      <View style={styles.systemsGrid}>
        <View style={styles.systemStatus}>
          <Text style={styles.systemLabel}>Engine</Text>
          <View
            style={[
              styles.systemDot,
              { backgroundColor: getHealthColor(health.engineHealth) }
            ]}
          />
        </View>
        <View style={styles.systemStatus}>
          <Text style={styles.systemLabel}>Transmission</Text>
          <View
            style={[
              styles.systemDot,
              { backgroundColor: getHealthColor(health.transmissionHealth) }
            ]}
          />
        </View>
        <View style={styles.systemStatus}>
          <Text style={styles.systemLabel}>Brakes</Text>
          <View
            style={[
              styles.systemDot,
              { backgroundColor: getHealthColor(health.brakeHealth) }
            ]}
          />
        </View>
      </View>

      <Text style={styles.lastUpdate}>
        Last Update: {new Date(health.lastUpdated).toLocaleTimeString()}
      </Text>
    </TouchableOpacity>
  );
};

interface SystemDetailProps {
  title: string;
  health: number;
  temperature?: number;
  pressure?: number;
  vibration?: number;
  alerts: number;
}

const SystemDetail: React.FC<SystemDetailProps> = ({
  title,
  health,
  temperature,
  pressure,
  vibration,
  alerts,
}) => {
  const getHealthColor = (score: number) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 75) return '#8BC34A';
    if (score >= 60) return '#FFC107';
    if (score >= 40) return '#FF9800';
    return '#F44336';
  };

  return (
    <View style={styles.systemDetail}>
      <View style={styles.systemHeader}>
        <Text style={styles.systemTitle}>{title}</Text>
        <View style={styles.systemHealthBadge}>
          <Text style={[styles.systemHealthText, { color: getHealthColor(health) }]}>
            {health}%
          </Text>
        </View>
      </View>

      <View style={styles.telemetryGrid}>
        {temperature && (
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>Temp</Text>
            <Text style={styles.telemetryValue}>{temperature}°C</Text>
          </View>
        )}
        {pressure && (
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>Pressure</Text>
            <Text style={styles.telemetryValue}>{pressure} PSI</Text>
          </View>
        )}
        {vibration && (
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>Vibration</Text>
            <Text style={styles.telemetryValue}>{vibration} Hz</Text>
          </View>
        )}
        <View style={styles.telemetryItem}>
          <Text style={styles.telemetryLabel}>Alerts</Text>
          <Text style={[styles.telemetryValue, alerts > 0 && { color: '#F44336' }]}>
            {alerts}
          </Text>
        </View>
      </View>
    </View>
  );
};

interface PredictiveAlertProps {
  type: string;
  severity: MaintenanceSeverity;
  probability: number;
  daysUntilFailure: number;
  description: string;
  onPress: () => void;
}

const PredictiveAlert: React.FC<PredictiveAlertProps> = ({
  type,
  severity,
  probability,
  daysUntilFailure,
  description,
  onPress,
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

  return (
    <TouchableOpacity style={styles.predictiveAlert} onPress={onPress}>
      <View style={[styles.alertSeverityBar, { backgroundColor: getSeverityColor(severity) }]} />
      
      <View style={styles.alertContent}>
        <View style={styles.alertHeader}>
          <Text style={styles.alertType}>{type}</Text>
          <Text style={styles.alertProbability}>{(probability * 100).toFixed(0)}%</Text>
        </View>
        
        <Text style={styles.alertDescription}>{description}</Text>
        
        <View style={styles.alertFooter}>
          <Text style={styles.alertTiming}>
            Predicted in {daysUntilFailure} days
          </Text>
          <Text style={[styles.alertSeverityText, { color: getSeverityColor(severity) }]}>
            {severity.toUpperCase()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const VehicleHealthMonitor: React.FC = () => {
  const {
    isCollectingData,
    connectionStatus,
    vehicles,
    vehicleHealth,
    getVehicleHealth,
    syncVehicleData,
  } = useVehicleData();

  const {
    isTraining,
    modelAccuracy,
    failurePatterns,
    generatePredictions,
    trainModel,
  } = usePredictiveModels();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'detailed'>('grid');
  const [predictions, setPredictions] = useState<any[]>([]);

  // Generate mock predictions based on failure patterns
  useEffect(() => {
    const mockPredictions = failurePatterns.map(pattern => ({
      vehicleId: vehicles[Math.floor(Math.random() * vehicles.length)]?.id || 'VH-001',
      type: pattern.component,
      severity: pattern.confidence > 0.8 ? MaintenanceSeverity.HIGH : 
               pattern.confidence > 0.6 ? MaintenanceSeverity.MEDIUM : MaintenanceSeverity.LOW,
      probability: pattern.confidence,
      daysUntilFailure: Math.floor(pattern.avgTimeToFailure),
      description: `${pattern.component} showing wear patterns. Expected failure in ${Math.floor(pattern.avgTimeToFailure)} days.`,
    }));
    setPredictions(mockPredictions);
  }, [failurePatterns, vehicles]);

  useEffect(() => {
    // In a real implementation, this would subscribe to real-time vehicle updates
    console.log(`Monitoring ${vehicles.length} vehicles`);
  }, [vehicles]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await syncVehicleData();
      // Generate fresh predictions for all vehicles
      for (const vehicle of vehicles) {
        await generatePredictions(vehicle, 30); // 30 day prediction window
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh vehicle data');
    } finally {
      setRefreshing(false);
    }
  };

  const handleVehiclePress = (vehicleId: string) => {
    setSelectedVehicle(vehicleId);
    setViewMode('detailed');
  };

  const handleAlertPress = (alert: any) => {
    Alert.alert(
      'Predictive Alert',
      `${alert.description}\n\nProbability: ${(alert.probability * 100).toFixed(0)}%\nExpected in: ${alert.daysUntilFailure} days`,
      [
        { text: 'Dismiss' },
        { text: 'Schedule Maintenance', onPress: () => console.log('Navigate to scheduler') },
      ]
    );
  };

  const renderGridView = () => (
    <ScrollView
      style={styles.gridContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fleet Overview</Text>
        <View style={styles.vehicleGrid}>
          {vehicles.map((vehicle) => {
            const health = getVehicleHealth(vehicle.id);
            return health ? (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                health={health}
                onPress={() => handleVehiclePress(vehicle.id)}
              />
            ) : null;
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Predictive Alerts</Text>
        {predictions.map((prediction, index) => (
          <PredictiveAlert
            key={index}
            type={prediction.type}
            severity={prediction.severity}
            probability={prediction.probability}
            daysUntilFailure={prediction.daysUntilFailure || 30}
            description={prediction.description}
            onPress={() => handleAlertPress(prediction)}
          />
        ))}
      </View>
    </ScrollView>
  );

  const renderDetailedView = () => {
    const vehicle = vehicles.find(v => v.id === selectedVehicle);
    const health = vehicle ? getVehicleHealth(vehicle.id) : null;

    if (!vehicle || !health) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Vehicle data not available</Text>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.detailContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.detailHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setViewMode('grid')}
          >
            <Text style={styles.backButtonText}>← Back to Fleet</Text>
          </TouchableOpacity>
          
          <Text style={styles.detailTitle}>
            {vehicle.make} {vehicle.model} ({vehicle.id})
          </Text>
          
          <View style={styles.overallHealth}>
            <Text style={styles.overallHealthLabel}>Overall Health</Text>
            <Text style={styles.overallHealthValue}>{health.overallScore}%</Text>
          </View>
        </View>

        <View style={styles.systemsSection}>
          <Text style={styles.sectionTitle}>System Details</Text>
          
          <SystemDetail
            title="Engine"
            health={health.engineHealth}
            temperature={85}
            alerts={health.alertsActive.length}
          />
          
          <SystemDetail
            title="Transmission"
            health={health.transmissionHealth}
            temperature={75}
            pressure={120}
            alerts={0}
          />
          
          <SystemDetail
            title="Brakes"
            health={health.brakeHealth}
            pressure={32}
            vibration={2.1}
            alerts={1}
          />
        </View>

        <View style={styles.predictionsSection}>
          <Text style={styles.sectionTitle}>Predictions for this Vehicle</Text>
          {predictions
            .filter(p => p.vehicleId === selectedVehicle)
            .map((prediction, index) => (
              <PredictiveAlert
                key={index}
                type={prediction.type}
                severity={prediction.severity}
                probability={prediction.probability}
                daysUntilFailure={prediction.daysUntilFailure || 30}
                description={prediction.description}
                onPress={() => handleAlertPress(prediction)}
              />
            ))}
        </View>
      </ScrollView>
    );
  };

  if (isCollectingData && vehicles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading vehicle data...</Text>
      </View>
    );
  }

  if (connectionStatus === 'disconnected') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Connection Error: Unable to connect to vehicle data service
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Vehicle Health Monitor</Text>
        <Text style={styles.subtitle}>
          {vehicles.length} vehicles • Real-time monitoring
        </Text>
      </View>

      {viewMode === 'grid' ? renderGridView() : renderDetailedView()}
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
  gridContainer: {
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
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vehicleCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  vehicleId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  healthScore: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  vehicleInfo: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 8,
  },
  healthStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  systemsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  systemStatus: {
    alignItems: 'center',
  },
  systemLabel: {
    fontSize: 10,
    color: '#757575',
    marginBottom: 4,
  },
  systemDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  lastUpdate: {
    fontSize: 10,
    color: '#757575',
    textAlign: 'center',
  },
  detailContainer: {
    flex: 1,
  },
  detailHeader: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    color: '#1976D2',
    fontSize: 16,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  overallHealth: {
    alignItems: 'center',
  },
  overallHealthLabel: {
    fontSize: 14,
    color: '#757575',
  },
  overallHealthValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  systemsSection: {
    padding: 16,
  },
  systemDetail: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  systemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  systemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  systemHealthBadge: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  systemHealthText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  telemetryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  telemetryItem: {
    alignItems: 'center',
  },
  telemetryLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  telemetryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  predictionsSection: {
    padding: 16,
  },
  predictiveAlert: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: 'row',
  },
  alertSeverityBar: {
    width: 4,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  alertContent: {
    flex: 1,
    padding: 12,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  alertProbability: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F57C00',
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTiming: {
    fontSize: 12,
    color: '#757575',
  },
  alertSeverityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#757575',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});