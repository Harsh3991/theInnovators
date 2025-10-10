// Diagnosis Agent hook - Vehicle health analysis and failure prediction
import { useState, useCallback, useEffect } from 'react';
import {
  Vehicle,
  MaintenancePrediction,
  SensorData,
  MaintenanceSeverity,
  ServiceType,
  UrgencyLevel,
  ApiResponse,
} from '../types';
import { 
  SENSOR_THRESHOLDS, 
  HEALTH_SCORE_WEIGHTS,
  FAILURE_PROBABILITY_FACTORS,
  DIAGNOSTIC_CODES
} from '../constants/vehicleData';
import { DIAGNOSIS_AGENT_CONFIG } from '../constants/agentTypes';

interface DiagnosisState {
  isAnalyzing: boolean;
  lastAnalysisTime: Date | null;
  totalVehiclesAnalyzed: number;
  criticalAlertsGenerated: number;
  averageAnalysisTime: number;
}

interface HealthAnalysis {
  overallScore: number;
  componentScores: Record<string, number>;
  criticalIssues: string[];
  warnings: string[];
  recommendations: string[];
  riskFactors: string[];
}

export const useDiagnosisAgent = () => {
  const [state, setState] = useState<DiagnosisState>({
    isAnalyzing: false,
    lastAnalysisTime: null,
    totalVehiclesAnalyzed: 0,
    criticalAlertsGenerated: 0,
    averageAnalysisTime: 0,
  });

  const [analysisHistory, setAnalysisHistory] = useState<Record<string, HealthAnalysis>>({});

  // Analyze individual sensor readings
  const analyzeSensorData = useCallback((sensorData: SensorData): {
    score: number;
    issues: string[];
    warnings: string[];
  } => {
    let score = 100;
    const issues: string[] = [];
    const warnings: string[] = [];

    // Engine Temperature Analysis
    if (sensorData.engineTemperature > SENSOR_THRESHOLDS.engineTemperature.critical.min) {
      score -= 25;
      issues.push(`Critical engine temperature: ${sensorData.engineTemperature}°F`);
    } else if (sensorData.engineTemperature > SENSOR_THRESHOLDS.engineTemperature.warning.min) {
      score -= 10;
      warnings.push(`High engine temperature: ${sensorData.engineTemperature}°F`);
    }

    // Battery Voltage Analysis
    if (sensorData.batteryVoltage < SENSOR_THRESHOLDS.batteryVoltage.critical.max) {
      score -= 20;
      issues.push(`Critical battery voltage: ${sensorData.batteryVoltage}V`);
    } else if (sensorData.batteryVoltage < SENSOR_THRESHOLDS.batteryVoltage.warning.max) {
      score -= 8;
      warnings.push(`Low battery voltage: ${sensorData.batteryVoltage}V`);
    }

    // Oil Pressure Analysis
    if (sensorData.oilPressure < SENSOR_THRESHOLDS.oilPressure.critical.max) {
      score -= 30;
      issues.push(`Critical oil pressure: ${sensorData.oilPressure} PSI`);
    } else if (sensorData.oilPressure < SENSOR_THRESHOLDS.oilPressure.warning.max) {
      score -= 12;
      warnings.push(`Low oil pressure: ${sensorData.oilPressure} PSI`);
    }

    // Tire Pressure Analysis
    const tires = Object.entries(sensorData.tirePressure);
    tires.forEach(([position, pressure]) => {
      if (pressure < SENSOR_THRESHOLDS.tirePressure.critical.max) {
        score -= 8;
        issues.push(`Critical tire pressure ${position}: ${pressure} PSI`);
      } else if (pressure < SENSOR_THRESHOLDS.tirePressure.warning.max) {
        score -= 3;
        warnings.push(`Low tire pressure ${position}: ${pressure} PSI`);
      }
    });

    // Brake Wear Analysis
    const brakes = Object.entries(sensorData.brakeWear);
    brakes.forEach(([position, wear]) => {
      if (wear < SENSOR_THRESHOLDS.brakeWear.critical.max) {
        score -= 15;
        issues.push(`Critical brake wear ${position}: ${wear}% remaining`);
      } else if (wear < SENSOR_THRESHOLDS.brakeWear.warning.max) {
        score -= 6;
        warnings.push(`Low brake wear ${position}: ${wear}% remaining`);
      }
    });

    // Transmission Fluid Temperature
    if (sensorData.transmissionFluid > SENSOR_THRESHOLDS.transmissionFluid.critical.min) {
      score -= 20;
      issues.push(`Critical transmission temperature: ${sensorData.transmissionFluid}°F`);
    } else if (sensorData.transmissionFluid > SENSOR_THRESHOLDS.transmissionFluid.warning.min) {
      score -= 8;
      warnings.push(`High transmission temperature: ${sensorData.transmissionFluid}°F`);
    }

    // Coolant Level Analysis
    if (sensorData.coolantLevel < SENSOR_THRESHOLDS.coolantLevel.critical.max) {
      score -= 18;
      issues.push(`Critical coolant level: ${sensorData.coolantLevel}%`);
    } else if (sensorData.coolantLevel < SENSOR_THRESHOLDS.coolantLevel.warning.max) {
      score -= 7;
      warnings.push(`Low coolant level: ${sensorData.coolantLevel}%`);
    }

    return {
      score: Math.max(0, score),
      issues,
      warnings,
    };
  }, []);

  // Calculate maintenance predictions based on vehicle data
  const generateMaintenancePredictions = useCallback((vehicle: Vehicle): MaintenancePrediction[] => {
    const predictions: MaintenancePrediction[] = [];
    const currentDate = new Date();

    // Engine-related predictions
    if (vehicle.sensorData.engineTemperature > SENSOR_THRESHOLDS.engineTemperature.warning.min) {
      predictions.push({
        id: `pred_${vehicle.id}_engine_${Date.now()}`,
        vehicleId: vehicle.id,
        component: 'engine_cooling_system',
        failureProbability: 0.75,
        severity: MaintenanceSeverity.HIGH,
        recommendedAction: 'Inspect cooling system and replace coolant',
        predictedDate: new Date(currentDate.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days
        confidence: 0.88,
        costEstimate: 250,
        urgency: UrgencyLevel.URGENT,
        rootCauseCategory: 'cooling_system',
        serviceType: ServiceType.REPAIR,
        description: 'Engine cooling system requires attention due to high temperature readings',
        riskFactors: ['High engine temperature', 'Coolant system stress'],
      });
    }

    // Battery predictions
    if (vehicle.sensorData.batteryVoltage < SENSOR_THRESHOLDS.batteryVoltage.warning.max) {
      predictions.push({
        id: `pred_${vehicle.id}_battery_${Date.now()}`,
        vehicleId: vehicle.id,
        component: 'battery',
        failureProbability: 0.65,
        severity: MaintenanceSeverity.MEDIUM,
        recommendedAction: 'Battery load test and potential replacement',
        predictedDate: new Date(currentDate.getTime() + 21 * 24 * 60 * 60 * 1000), // 21 days
        confidence: 0.82,
        costEstimate: 150,
        urgency: UrgencyLevel.MODERATE,
        rootCauseCategory: 'electrical',
        serviceType: ServiceType.ROUTINE,
        description: 'Battery showing signs of decreased performance',
        riskFactors: ['Low battery voltage', 'Age-related degradation'],
      });
    }

    // Brake predictions
    const minBrakeWear = Math.min(
      ...Object.values(vehicle.sensorData.brakeWear)
    );
    if (minBrakeWear < SENSOR_THRESHOLDS.brakeWear.warning.max) {
      const severity = minBrakeWear < SENSOR_THRESHOLDS.brakeWear.critical.max 
        ? MaintenanceSeverity.CRITICAL 
        : MaintenanceSeverity.HIGH;
      
      const daysUntilService = minBrakeWear < 20 ? 7 : 30;
      
      predictions.push({
        id: `pred_${vehicle.id}_brakes_${Date.now()}`,
        vehicleId: vehicle.id,
        component: 'brake_system',
        failureProbability: minBrakeWear < 20 ? 0.95 : 0.70,
        severity,
        recommendedAction: 'Brake pad and rotor inspection/replacement',
        predictedDate: new Date(currentDate.getTime() + daysUntilService * 24 * 60 * 60 * 1000),
        confidence: 0.92,
        costEstimate: 400,
        urgency: minBrakeWear < 20 ? UrgencyLevel.IMMEDIATE : UrgencyLevel.URGENT,
        rootCauseCategory: 'brake_system',
        serviceType: ServiceType.REPAIR,
        description: 'Brake system requires inspection due to wear patterns',
        riskFactors: ['Low brake pad wear', 'Safety critical system'],
      });
    }

    // Transmission predictions
    if (vehicle.sensorData.transmissionFluid > SENSOR_THRESHOLDS.transmissionFluid.warning.min) {
      predictions.push({
        id: `pred_${vehicle.id}_transmission_${Date.now()}`,
        vehicleId: vehicle.id,
        component: 'transmission',
        failureProbability: 0.60,
        severity: MaintenanceSeverity.HIGH,
        recommendedAction: 'Transmission fluid change and system inspection',
        predictedDate: new Date(currentDate.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days
        confidence: 0.85,
        costEstimate: 300,
        urgency: UrgencyLevel.URGENT,
        rootCauseCategory: 'transmission',
        serviceType: ServiceType.REPAIR,
        description: 'Transmission showing early signs of wear',
        riskFactors: ['High mileage', 'Transmission fluid condition'],
      });
    }

    // Mileage-based predictions
    const mileageFactor = vehicle.telematics.mileage / 100000; // Normalize by 100k miles
    if (mileageFactor > 0.5) { // Over 50k miles
      predictions.push({
        id: `pred_${vehicle.id}_routine_${Date.now()}`,
        vehicleId: vehicle.id,
        component: 'routine_maintenance',
        failureProbability: 0.40 + (mileageFactor * 0.3),
        severity: MaintenanceSeverity.MEDIUM,
        recommendedAction: 'Comprehensive vehicle inspection and routine maintenance',
        predictedDate: new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days
        confidence: 0.75,
        costEstimate: 200,
        urgency: UrgencyLevel.MODERATE,
        rootCauseCategory: 'preventive',
        serviceType: ServiceType.ROUTINE,
        description: 'Routine maintenance due based on mileage and time intervals',
        riskFactors: ['Vehicle age', 'Mileage intervals'],
      });
    }

    return predictions;
  }, []);

  // Perform comprehensive vehicle health analysis
  const analyzeVehicleHealth = useCallback(async (vehicle: Vehicle): Promise<ApiResponse<HealthAnalysis>> => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    const startTime = Date.now();

    try {
      // Analyze sensor data
      const sensorAnalysis = analyzeSensorData(vehicle.sensorData);
      
      // Calculate component scores
      const componentScores = {
        engine: sensorAnalysis.score * 0.9 + (vehicle.sensorData.engineTemperature < 220 ? 10 : 0),
        battery: vehicle.sensorData.batteryVoltage >= 12.4 ? 100 : (vehicle.sensorData.batteryVoltage / 12.4) * 100,
        brakes: Math.min(...Object.values(vehicle.sensorData.brakeWear)),
        transmission: vehicle.sensorData.transmissionFluid < 200 ? 100 : Math.max(0, 100 - (vehicle.sensorData.transmissionFluid - 200) * 2),
        cooling: vehicle.sensorData.coolantLevel,
        tires: Math.min(...Object.values(vehicle.sensorData.tirePressure)) / 35 * 100,
      };

      // Calculate overall health score with weighted components
      const overallScore = Math.round(
        componentScores.engine * 0.25 +
        componentScores.battery * 0.15 +
        componentScores.brakes * 0.20 +
        componentScores.transmission * 0.15 +
        componentScores.cooling * 0.15 +
        componentScores.tires * 0.10
      );

      // Generate recommendations
      const recommendations: string[] = [];
      if (overallScore < 70) {
        recommendations.push('Schedule comprehensive inspection within 7 days');
      }
      if (componentScores.brakes < 30) {
        recommendations.push('Immediate brake system service required');
      }
      if (componentScores.battery < 80) {
        recommendations.push('Battery test recommended');
      }
      if (componentScores.engine < 80) {
        recommendations.push('Engine diagnostic scan suggested');
      }

      // Identify risk factors
      const riskFactors: string[] = [];
      if (vehicle.telematics.mileage > 100000) {
        riskFactors.push('High mileage vehicle');
      }
      if (vehicle.year < 2020) {
        riskFactors.push('Aging vehicle components');
      }
      if (vehicle.telematics.drivingBehavior.hardBraking > 3) {
        riskFactors.push('Aggressive driving patterns');
      }

      const analysis: HealthAnalysis = {
        overallScore,
        componentScores,
        criticalIssues: sensorAnalysis.issues,
        warnings: sensorAnalysis.warnings,
        recommendations,
        riskFactors,
      };

      // Update analysis history
      setAnalysisHistory(prev => ({
        ...prev,
        [vehicle.id]: analysis,
      }));

      const analysisTime = Date.now() - startTime;
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        lastAnalysisTime: new Date(),
        totalVehiclesAnalyzed: prev.totalVehiclesAnalyzed + 1,
        criticalAlertsGenerated: prev.criticalAlertsGenerated + sensorAnalysis.issues.length,
        averageAnalysisTime: (prev.averageAnalysisTime * prev.totalVehiclesAnalyzed + analysisTime) / (prev.totalVehiclesAnalyzed + 1),
      }));

      return {
        success: true,
        data: analysis,
        timestamp: new Date(),
      };

    } catch (error) {
      setState(prev => ({ ...prev, isAnalyzing: false }));
      
      return {
        success: false,
        data: {} as HealthAnalysis,
        error: error instanceof Error ? error.message : 'Vehicle analysis failed',
        timestamp: new Date(),
      };
    }
  }, [analyzeSensorData]);

  // Analyze diagnostic trouble codes
  const analyzeDiagnosticCodes = useCallback((codes: string[]): {
    criticalCodes: string[];
    recommendations: string[];
    estimatedCost: number;
  } => {
    let estimatedCost = 0;
    const criticalCodes: string[] = [];
    const recommendations: string[] = [];

    codes.forEach(code => {
      const diagnostic = DIAGNOSTIC_CODES[code as keyof typeof DIAGNOSTIC_CODES];
      if (diagnostic) {
        if (diagnostic.severity === MaintenanceSeverity.CRITICAL || 
            diagnostic.severity === MaintenanceSeverity.HIGH) {
          criticalCodes.push(code);
        }
        recommendations.push(diagnostic.recommendedAction);
        
        // Estimate cost based on severity
        switch (diagnostic.severity) {
          case MaintenanceSeverity.CRITICAL:
            estimatedCost += 500;
            break;
          case MaintenanceSeverity.HIGH:
            estimatedCost += 300;
            break;
          case MaintenanceSeverity.MEDIUM:
            estimatedCost += 150;
            break;
          case MaintenanceSeverity.LOW:
            estimatedCost += 75;
            break;
        }
      }
    });

    return {
      criticalCodes,
      recommendations: [...new Set(recommendations)], // Remove duplicates
      estimatedCost,
    };
  }, []);

  // Get diagnosis performance metrics
  const getPerformanceMetrics = useCallback(() => {
    return {
      totalAnalyses: state.totalVehiclesAnalyzed,
      criticalAlerts: state.criticalAlertsGenerated,
      averageAnalysisTime: state.averageAnalysisTime,
      successRate: 0.98, // Simulated high success rate
      lastAnalysis: state.lastAnalysisTime,
      isActive: !state.isAnalyzing,
    };
  }, [state]);

  return {
    // State
    isAnalyzing: state.isAnalyzing,
    analysisHistory,
    performanceMetrics: getPerformanceMetrics(),

    // Core functions
    analyzeVehicleHealth,
    generateMaintenancePredictions,
    analyzeSensorData,
    analyzeDiagnosticCodes,

    // Utility functions
    getPerformanceMetrics,
  };
};