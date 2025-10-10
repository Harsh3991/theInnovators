// Vehicle specifications, sensor thresholds, and diagnostic codes

import { ServiceType, MaintenanceSeverity } from '../types';

// Vehicle Health Thresholds for Telemetry Analysis
export const VEHICLE_HEALTH_THRESHOLDS = {
  ENGINE: {
    temperature: {
      warning: 220,
      critical: 240,
    },
    oilPressure: {
      warning: 25,
      critical: 15,
    },
  },
  ELECTRICAL: {
    batteryVoltage: {
      warning: 12.3,
      critical: 11.7,
    },
  },
  BRAKE: {
    wearPercentage: {
      warning: 30,
      critical: 15,
    },
  },
};

// Vehicle Sensor Thresholds and Normal Ranges
export const SENSOR_THRESHOLDS = {
  engineTemperature: {
    normal: { min: 195, max: 220 }, // Fahrenheit
    warning: { min: 221, max: 240 },
    critical: { min: 241, max: 300 },
  },
  batteryVoltage: {
    normal: { min: 12.4, max: 14.7 }, // Volts
    warning: { min: 11.8, max: 12.3 },
    critical: { min: 0, max: 11.7 },
  },
  oilPressure: {
    normal: { min: 25, max: 80 }, // PSI
    warning: { min: 15, max: 24 },
    critical: { min: 0, max: 14 },
  },
  tirePressure: {
    normal: { min: 32, max: 40 }, // PSI
    warning: { min: 26, max: 31 },
    critical: { min: 0, max: 25 },
  },
  brakeWear: {
    normal: { min: 50, max: 100 }, // Percentage remaining
    warning: { min: 20, max: 49 },
    critical: { min: 0, max: 19 },
  },
  transmissionFluid: {
    normal: { min: 160, max: 200 }, // Fahrenheit
    warning: { min: 201, max: 240 },
    critical: { min: 241, max: 300 },
  },
  coolantLevel: {
    normal: { min: 80, max: 100 }, // Percentage
    warning: { min: 60, max: 79 },
    critical: { min: 0, max: 59 },
  },
};

// Vehicle Components and Systems
export const VEHICLE_COMPONENTS = {
  engine: {
    subComponents: [
      'pistons',
      'valves',
      'timing_belt',
      'spark_plugs',
      'fuel_injectors',
      'air_filter',
      'oil_filter',
    ],
    criticalSensors: ['engineTemperature', 'oilPressure'],
    maintenanceInterval: 5000, // miles
  },
  transmission: {
    subComponents: [
      'gears',
      'clutch',
      'torque_converter',
      'transmission_filter',
      'transmission_fluid',
    ],
    criticalSensors: ['transmissionFluid'],
    maintenanceInterval: 30000, // miles
  },
  brakes: {
    subComponents: [
      'brake_pads',
      'brake_rotors',
      'brake_fluid',
      'brake_lines',
      'calipers',
    ],
    criticalSensors: ['brakeWear'],
    maintenanceInterval: 15000, // miles
  },
  electrical: {
    subComponents: [
      'battery',
      'alternator',
      'starter',
      'ignition_system',
      'wiring_harness',
    ],
    criticalSensors: ['batteryVoltage'],
    maintenanceInterval: 24, // months
  },
  cooling: {
    subComponents: [
      'radiator',
      'water_pump',
      'thermostat',
      'coolant_hoses',
      'cooling_fan',
    ],
    criticalSensors: ['engineTemperature', 'coolantLevel'],
    maintenanceInterval: 60000, // miles
  },
  tires: {
    subComponents: [
      'tire_treads',
      'tire_sidewalls',
      'tire_pressure_sensors',
      'wheel_alignment',
    ],
    criticalSensors: ['tirePressure'],
    maintenanceInterval: 6, // months
  },
};

// Vehicle Makes and Models Configuration
export const VEHICLE_MAKES = {
  TOYOTA: {
    name: 'Toyota',
    models: [
      { name: 'Camry', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Corolla', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'RAV4', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Prius', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
    ],
    commonIssues: ['oil_consumption', 'brake_wear', 'battery_degradation'],
  },
  HONDA: {
    name: 'Honda',
    models: [
      { name: 'Civic', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Accord', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'CR-V', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Pilot', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
    ],
    commonIssues: ['transmission_issues', 'ac_problems', 'suspension_wear'],
  },
  FORD: {
    name: 'Ford',
    models: [
      { name: 'F-150', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Mustang', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Explorer', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Fusion', years: [2018, 2019, 2020] },
    ],
    commonIssues: ['electrical_problems', 'engine_knock', 'cooling_issues'],
  },
  CHEVROLET: {
    name: 'Chevrolet',
    models: [
      { name: 'Silverado', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Malibu', years: [2018, 2019, 2020, 2021, 2022, 2023] },
      { name: 'Equinox', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'Tahoe', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
    ],
    commonIssues: ['fuel_pump_failure', 'transmission_slip', 'sensor_malfunction'],
  },
  BMW: {
    name: 'BMW',
    models: [
      { name: '3 Series', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: '5 Series', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'X3', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
      { name: 'X5', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024] },
    ],
    commonIssues: ['electronic_issues', 'cooling_leaks', 'suspension_problems'],
  },
};

// Diagnostic Trouble Codes (DTCs)
export const DIAGNOSTIC_CODES = {
  // Engine Codes (P0xxx)
  P0171: {
    code: 'P0171',
    description: 'System Too Lean (Bank 1)',
    system: 'engine',
    severity: MaintenanceSeverity.MEDIUM,
    possibleCauses: [
      'Dirty/faulty MAF sensor',
      'Vacuum leak',
      'Faulty fuel pump',
      'Dirty fuel injectors',
    ],
    recommendedAction: 'Inspect air intake system and fuel delivery',
  },
  P0300: {
    code: 'P0300',
    description: 'Random/Multiple Cylinder Misfire Detected',
    system: 'engine',
    severity: MaintenanceSeverity.HIGH,
    possibleCauses: [
      'Faulty spark plugs',
      'Faulty ignition coils',
      'Fuel delivery issues',
      'Engine mechanical problems',
    ],
    recommendedAction: 'Immediate engine inspection required',
  },
  P0420: {
    code: 'P0420',
    description: 'Catalyst System Efficiency Below Threshold',
    system: 'emissions',
    severity: MaintenanceSeverity.MEDIUM,
    possibleCauses: [
      'Faulty catalytic converter',
      'Faulty oxygen sensor',
      'Engine misfire',
      'Fuel contamination',
    ],
    recommendedAction: 'Emissions system diagnosis',
  },
  // Transmission Codes (P07xx-P09xx)
  P0750: {
    code: 'P0750',
    description: 'Shift Solenoid A Malfunction',
    system: 'transmission',
    severity: MaintenanceSeverity.HIGH,
    possibleCauses: [
      'Faulty shift solenoid',
      'Transmission fluid issues',
      'Wiring problems',
      'TCM malfunction',
    ],
    recommendedAction: 'Transmission system inspection',
  },
  // ABS/Brake Codes (C0xxx)
  C0035: {
    code: 'C0035',
    description: 'Left Front Wheel Speed Sensor Circuit',
    system: 'brakes',
    severity: MaintenanceSeverity.HIGH,
    possibleCauses: [
      'Faulty wheel speed sensor',
      'Damaged sensor wiring',
      'Corroded connections',
      'ABS module fault',
    ],
    recommendedAction: 'ABS system diagnosis required',
  },
  // Body/Electrical Codes (B0xxx)
  B0001: {
    code: 'B0001',
    description: 'Driver Airbag Circuit Low',
    system: 'safety',
    severity: MaintenanceSeverity.CRITICAL,
    possibleCauses: [
      'Faulty airbag',
      'Damaged wiring',
      'Clock spring failure',
      'SRS module fault',
    ],
    recommendedAction: 'Immediate safety system inspection',
  },
};

// Maintenance Schedule Templates
export const MAINTENANCE_SCHEDULES = {
  routine: {
    oilChange: { interval: 5000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    tireRotation: { interval: 6000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    airFilter: { interval: 12000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    brakeInspection: { interval: 15000, unit: 'miles', serviceType: ServiceType.INSPECTION },
    transmissionService: { interval: 30000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    coolantFlush: { interval: 60000, unit: 'miles', serviceType: ServiceType.ROUTINE },
  },
  severe: {
    oilChange: { interval: 3000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    tireRotation: { interval: 5000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    airFilter: { interval: 8000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    brakeInspection: { interval: 10000, unit: 'miles', serviceType: ServiceType.INSPECTION },
    transmissionService: { interval: 20000, unit: 'miles', serviceType: ServiceType.ROUTINE },
    coolantFlush: { interval: 40000, unit: 'miles', serviceType: ServiceType.ROUTINE },
  },
};

// Failure Probability Factors
export const FAILURE_PROBABILITY_FACTORS = {
  age: {
    new: 0.05, // 0-2 years
    moderate: 0.15, // 3-5 years
    aging: 0.30, // 6-8 years
    old: 0.50, // 9+ years
  },
  mileage: {
    low: 0.05, // 0-50k miles
    moderate: 0.15, // 50-100k miles
    high: 0.30, // 100-150k miles
    extreme: 0.50, // 150k+ miles
  },
  maintenance: {
    excellent: 0.05, // Regular maintenance
    good: 0.15, // Mostly on schedule
    poor: 0.35, // Irregular maintenance
    neglected: 0.60, // No maintenance
  },
  drivingConditions: {
    normal: 0.10,
    city: 0.20, // Stop-and-go traffic
    highway: 0.05, // Steady speeds
    severe: 0.40, // Extreme weather, heavy loads
  },
};

// Health Score Calculation Weights
export const HEALTH_SCORE_WEIGHTS = {
  sensorReadings: 0.40,
  maintenanceHistory: 0.25,
  drivingBehavior: 0.15,
  vehicleAge: 0.10,
  mileage: 0.10,
};

// Vehicle Health Categories
export const HEALTH_CATEGORIES = {
  excellent: { min: 90, max: 100, color: '#4CAF50', description: 'Excellent condition' },
  good: { min: 75, max: 89, color: '#8BC34A', description: 'Good condition' },
  fair: { min: 60, max: 74, color: '#FFC107', description: 'Needs attention' },
  poor: { min: 40, max: 59, color: '#FF9800', description: 'Requires maintenance' },
  critical: { min: 0, max: 39, color: '#F44336', description: 'Critical issues' },
};