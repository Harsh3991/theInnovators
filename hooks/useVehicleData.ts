// Vehicle Data hook - Real-time vehicle data management and telemetry processing
import { useCallback, useEffect, useState } from 'react';
import { DIAGNOSTIC_CODES, VEHICLE_HEALTH_THRESHOLDS } from '../constants/vehicleData';
import {
  ApiResponse,
  DiagnosticTroubleCodes,
  MaintenanceRecord,
  SensorReading,
  TelemetryData,
  Vehicle,
  VehicleHealth,
} from '../types';

interface VehicleDataState {
  isCollectingData: boolean;
  totalVehiclesMonitored: number;
  dataPointsCollected: number;
  lastSyncTimestamp?: Date;
  connectionStatus: 'connected' | 'disconnected' | 'syncing';
}

interface VehicleDataMetrics {
  totalVehicles: number;
  activeConnections: number;
  healthyVehicles: number;
  vehiclesAtRisk: number;
  averageHealthScore: number;
  lastUpdateTime: Date;
}

// Static JSON imports to avoid runtime dynamic async-require resolution issues
import maintenanceData from '../data/maintenanceHistory.json';
import vehiclesData from '../data/vehicles.json';

export const useVehicleData = () => {
  const [state, setState] = useState<VehicleDataState>({
    isCollectingData: true,
    totalVehiclesMonitored: 0,
    dataPointsCollected: 0,
    connectionStatus: 'connected',
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleHealth, setVehicleHealth] = useState<VehicleHealth[]>([]);
  const [telemetryData, setTelemetryData] = useState<Map<string, TelemetryData[]>>(new Map());
  const [maintenanceHistory, setMaintenanceHistory] = useState<MaintenanceRecord[]>([]);

  // Load initial vehicle data
  useEffect(() => {
    const loadVehicleData = async () => {
      try {
        // Use the statically imported JSON data (TypeScript resolves these at compile time)
        const rawVehicles = (vehiclesData as any[]) || [];
        const rawMaintenance = (maintenanceData as any[]) || [];

        // Convert vehicle data with proper date handling
        const convertedVehicles: Vehicle[] = rawVehicles.map(vehicle => ({
          ...vehicle,
          registrationDate: new Date(vehicle.registrationDate),
          lastServiceDate: vehicle.lastServiceDate ? new Date(vehicle.lastServiceDate) : undefined,
          warrantyExpiry: vehicle.warrantyExpiry ? new Date(vehicle.warrantyExpiry) : undefined,
        }));

        // Convert maintenance history
        const convertedMaintenance: MaintenanceRecord[] = rawMaintenance.map(record => ({
          ...record,
          serviceDate: new Date(record.serviceDate),
          nextServiceDue: record.nextServiceDue ? new Date(record.nextServiceDue) : undefined,
        }));

        setVehicles(convertedVehicles);
        setMaintenanceHistory(convertedMaintenance);

        // Generate initial vehicle health data
        const initialHealth = convertedVehicles.map(vehicle => generateVehicleHealth(vehicle));
        setVehicleHealth(initialHealth);

        setState(prev => ({
          ...prev,
          totalVehiclesMonitored: convertedVehicles.length,
          lastSyncTimestamp: new Date(),
        }));

      } catch (error) {
        console.error('Failed to load vehicle data:', error);
        setState(prev => ({ ...prev, connectionStatus: 'disconnected' }));
      }
    };

    loadVehicleData();
  }, []);

  // Simulate real-time telemetry data collection
  useEffect(() => {
    if (!state.isCollectingData) return;

    const telemetryInterval = setInterval(() => {
      vehicles.forEach(vehicle => {
        const newTelemetryData = generateTelemetryData(vehicle);
        
        setTelemetryData(prev => {
          const newMap = new Map(prev);
          const existingData = newMap.get(vehicle.id) || [];
          
          // Keep only last 100 data points per vehicle
          const updatedData = [...existingData, newTelemetryData].slice(-100);
          newMap.set(vehicle.id, updatedData);
          
          return newMap;
        });

        // Update vehicle health based on latest telemetry
        setVehicleHealth(prev => 
          prev.map(health => 
            health.vehicleId === vehicle.id
              ? updateVehicleHealthFromTelemetry(health, newTelemetryData)
              : health
          )
        );
      });

      setState(prev => ({
        ...prev,
        dataPointsCollected: prev.dataPointsCollected + vehicles.length,
        lastSyncTimestamp: new Date(),
      }));
    }, 5000); // Collect data every 5 seconds

    return () => clearInterval(telemetryInterval);
  }, [state.isCollectingData, vehicles]);

  // Generate simulated vehicle health data
  const generateVehicleHealth = (vehicle: Vehicle): VehicleHealth => {
    const mileage = vehicle.telematics.mileage;
    const age = new Date().getFullYear() - vehicle.year;
    
    // Calculate base health score based on age and mileage
    let baseScore = 100;
    baseScore -= age * 2; // Reduce by 2% per year
    baseScore -= Math.floor(mileage / 10000) * 3; // Reduce by 3% per 10k miles
    
    // Add some randomness for simulation
    baseScore += (Math.random() - 0.5) * 20;
    baseScore = Math.max(0, Math.min(100, baseScore));

    return {
      vehicleId: vehicle.id,
      overallScore: Math.round(baseScore),
      engineHealth: Math.round(baseScore + (Math.random() - 0.5) * 10),
      brakeHealth: Math.round(baseScore + (Math.random() - 0.5) * 10),
      transmissionHealth: Math.round(baseScore + (Math.random() - 0.5) * 10),
      batteryHealth: Math.round(baseScore + (Math.random() - 0.5) * 15),
      tireHealth: Math.round(baseScore + (Math.random() - 0.5) * 10),
      lastUpdated: new Date(),
      alertsActive: baseScore < 70 ? ['Low health score detected'] : [],
    };
  };

  // Generate simulated telemetry data
  const generateTelemetryData = (vehicle: Vehicle): TelemetryData => {
    const timestamp = new Date();
    
    // Generate realistic sensor readings based on vehicle type and age
    const baseTemp = 190 + (Math.random() - 0.5) * 20; // Engine temp
    const baseOilPressure = 40 + (Math.random() - 0.5) * 10;
    const baseBatteryVoltage = 12.6 + (Math.random() - 0.5) * 0.8;

    return {
      vehicleId: vehicle.id,
      timestamp,
      location: {
        latitude: 37.7749 + (Math.random() - 0.5) * 0.1,
        longitude: -122.4194 + (Math.random() - 0.5) * 0.1,
      },
      speed: Math.max(0, Math.random() * 80), // 0-80 mph
      engineRPM: 800 + Math.random() * 2200, // 800-3000 RPM
      fuelLevel: Math.max(5, Math.random() * 100), // 5-100%
      engineTemperature: baseTemp,
      oilPressure: baseOilPressure,
      batteryVoltage: baseBatteryVoltage,
      diagnosticCodes: generateRandomDTCs(),
      sensors: generateSensorReadings(),
    };
  };

  // Generate random diagnostic trouble codes
  const generateRandomDTCs = (): DiagnosticTroubleCodes => {
    const codes = Object.keys(DIAGNOSTIC_CODES).filter(code => code.startsWith('P0')); // Engine codes
    const activeCount = Math.floor(Math.random() * 3); // 0-2 active codes
    
    const activeCodes: string[] = [];
    for (let i = 0; i < activeCount; i++) {
      const randomCode = codes[Math.floor(Math.random() * codes.length)];
      if (!activeCodes.includes(randomCode)) {
        activeCodes.push(randomCode);
      }
    }

    return {
      active: activeCodes,
      pending: [],
      permanent: [],
    };
  };

  // Generate sensor readings
  const generateSensorReadings = (): SensorReading[] => {
    const sensorTypes = [
      'throttle_position',
      'mass_air_flow',
      'oxygen_sensor',
      'coolant_temp',
      'intake_pressure',
    ];

    return sensorTypes.map(type => ({
      sensorId: `${type}_sensor`,
      type,
      value: Math.random() * 100,
      unit: getUnitForSensorType(type),
      timestamp: new Date(),
      status: Math.random() > 0.9 ? 'warning' : 'normal', // 10% chance of warning
    }));
  };

  // Get unit for sensor type
  const getUnitForSensorType = (type: string): string => {
    switch (type) {
      case 'throttle_position': return '%';
      case 'mass_air_flow': return 'g/s';
      case 'oxygen_sensor': return 'V';
      case 'coolant_temp': return '°F';
      case 'intake_pressure': return 'kPa';
      default: return '';
    }
  };

  // Update vehicle health based on telemetry data
  const updateVehicleHealthFromTelemetry = (
    currentHealth: VehicleHealth,
    telemetry: TelemetryData
  ): VehicleHealth => {
    const alerts: string[] = [...currentHealth.alertsActive];
    let healthAdjustment = 0;

    // Check thresholds and adjust health scores
    if (telemetry.engineTemperature > VEHICLE_HEALTH_THRESHOLDS.ENGINE.temperature.critical) {
      alerts.push('Critical engine temperature');
      healthAdjustment -= 5;
    } else if (telemetry.engineTemperature > VEHICLE_HEALTH_THRESHOLDS.ENGINE.temperature.warning) {
      alerts.push('High engine temperature');
      healthAdjustment -= 2;
    }

    if (telemetry.oilPressure < VEHICLE_HEALTH_THRESHOLDS.ENGINE.oilPressure.critical) {
      alerts.push('Critical oil pressure');
      healthAdjustment -= 5;
    } else if (telemetry.oilPressure < VEHICLE_HEALTH_THRESHOLDS.ENGINE.oilPressure.warning) {
      alerts.push('Low oil pressure');
      healthAdjustment -= 2;
    }

    if (telemetry.batteryVoltage < VEHICLE_HEALTH_THRESHOLDS.ELECTRICAL.batteryVoltage.critical) {
      alerts.push('Critical battery voltage');
      healthAdjustment -= 3;
    } else if (telemetry.batteryVoltage < VEHICLE_HEALTH_THRESHOLDS.ELECTRICAL.batteryVoltage.warning) {
      alerts.push('Low battery voltage');
      healthAdjustment -= 1;
    }

    // Remove duplicate alerts
    const uniqueAlerts = Array.from(new Set(alerts));

    return {
      ...currentHealth,
      overallScore: Math.max(0, Math.min(100, currentHealth.overallScore + healthAdjustment)),
      engineHealth: telemetry.engineTemperature > VEHICLE_HEALTH_THRESHOLDS.ENGINE.temperature.warning
        ? Math.max(0, currentHealth.engineHealth - 2)
        : currentHealth.engineHealth,
      batteryHealth: telemetry.batteryVoltage < VEHICLE_HEALTH_THRESHOLDS.ELECTRICAL.batteryVoltage.warning
        ? Math.max(0, currentHealth.batteryHealth - 2)
        : currentHealth.batteryHealth,
      lastUpdated: new Date(),
      alertsActive: uniqueAlerts.slice(0, 5), // Keep max 5 alerts
    };
  };

  // Get vehicle by ID
  const getVehicleById = useCallback((vehicleId: string): Vehicle | undefined => {
    return vehicles.find(v => v.id === vehicleId);
  }, [vehicles]);

  // Get vehicle health by ID
  const getVehicleHealth = useCallback((vehicleId: string): VehicleHealth | undefined => {
    return vehicleHealth.find(h => h.vehicleId === vehicleId);
  }, [vehicleHealth]);

  // Get latest telemetry for vehicle
  const getLatestTelemetry = useCallback((vehicleId: string): TelemetryData | undefined => {
    const vehicleTelemetry = telemetryData.get(vehicleId);
    return vehicleTelemetry && vehicleTelemetry.length > 0
      ? vehicleTelemetry[vehicleTelemetry.length - 1]
      : undefined;
  }, [telemetryData]);

  // Get telemetry history for vehicle
  const getTelemetryHistory = useCallback((
    vehicleId: string,
    limit?: number
  ): TelemetryData[] => {
    const vehicleTelemetry = telemetryData.get(vehicleId) || [];
    return limit ? vehicleTelemetry.slice(-limit) : vehicleTelemetry;
  }, [telemetryData]);

  // Add maintenance record
  const addMaintenanceRecord = useCallback((record: Omit<MaintenanceRecord, 'id'>): void => {
    const newRecord: MaintenanceRecord = {
      ...record,
      id: `maint_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    setMaintenanceHistory(prev => [...prev, newRecord]);

    // Update vehicle's last service date
    setVehicles(prev => 
      prev.map(vehicle => 
        vehicle.id === record.vehicleId
          ? { ...vehicle, lastServiceDate: record.serviceDate }
          : vehicle
      )
    );
  }, []);

  // Calculate vehicle data metrics
  const calculateMetrics = useCallback((): VehicleDataMetrics => {
    const totalVehicles = vehicles.length;
    const activeConnections = vehicles.filter(v => 
      telemetryData.has(v.id) && telemetryData.get(v.id)!.length > 0
    ).length;

    const healthyVehicles = vehicleHealth.filter(h => h.overallScore >= 70).length;
    const vehiclesAtRisk = vehicleHealth.filter(h => 
      h.overallScore < 70 || h.alertsActive.length > 0
    ).length;

    const averageHealthScore = vehicleHealth.length > 0
      ? vehicleHealth.reduce((sum, h) => sum + h.overallScore, 0) / vehicleHealth.length
      : 0;

    return {
      totalVehicles,
      activeConnections,
      healthyVehicles,
      vehiclesAtRisk,
      averageHealthScore: Math.round(averageHealthScore),
      lastUpdateTime: state.lastSyncTimestamp || new Date(),
    };
  }, [vehicles, vehicleHealth, telemetryData, state.lastSyncTimestamp]);

  // Toggle data collection
  const toggleDataCollection = useCallback((enabled: boolean): void => {
    setState(prev => ({ 
      ...prev, 
      isCollectingData: enabled,
      connectionStatus: enabled ? 'connected' : 'disconnected'
    }));
  }, []);

  // Sync vehicle data (simulate API sync)
  const syncVehicleData = useCallback(async (): Promise<ApiResponse<void>> => {
    setState(prev => ({ ...prev, connectionStatus: 'syncing' }));

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      setState(prev => ({
        ...prev,
        connectionStatus: 'connected',
        lastSyncTimestamp: new Date(),
      }));

      return {
        success: true,
        data: undefined,
        timestamp: new Date(),
      };

    } catch (error) {
      setState(prev => ({ ...prev, connectionStatus: 'disconnected' }));
      
      return {
        success: false,
        data: undefined,
        error: error instanceof Error ? error.message : 'Sync failed',
        timestamp: new Date(),
      };
    }
  }, []);

  return {
    // State
    isCollectingData: state.isCollectingData,
    connectionStatus: state.connectionStatus,
    vehicles,
    vehicleHealth,
    maintenanceHistory,
    metrics: calculateMetrics(),

    // Core functions
    getVehicleById,
    getVehicleHealth,
    getLatestTelemetry,
    getTelemetryHistory,
    addMaintenanceRecord,

    // Management functions
    toggleDataCollection,
    syncVehicleData,

    // Utility functions
    calculateMetrics,
  };
};