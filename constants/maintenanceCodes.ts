// Maintenance codes, severity levels, and RCA categories

import { MaintenanceSeverity, ServiceType, UrgencyLevel, CAPAType, RCAStatus } from '../types';

// Standard Maintenance Codes
export const MAINTENANCE_CODES = {
  // Preventive Maintenance
  PM001: {
    code: 'PM001',
    description: 'Oil and Filter Change',
    category: 'preventive',
    serviceType: ServiceType.ROUTINE,
    severity: MaintenanceSeverity.LOW,
    estimatedTime: 30, // minutes
    estimatedCost: { min: 50, max: 80 },
  },
  PM002: {
    code: 'PM002',
    description: 'Tire Rotation and Balance',
    category: 'preventive',
    serviceType: ServiceType.ROUTINE,
    severity: MaintenanceSeverity.LOW,
    estimatedTime: 45,
    estimatedCost: { min: 40, max: 60 },
  },
  PM003: {
    code: 'PM003',
    description: 'Brake Inspection',
    category: 'preventive',
    serviceType: ServiceType.INSPECTION,
    severity: MaintenanceSeverity.MEDIUM,
    estimatedTime: 60,
    estimatedCost: { min: 80, max: 120 },
  },
  PM004: {
    code: 'PM004',
    description: 'Transmission Service',
    category: 'preventive',
    serviceType: ServiceType.ROUTINE,
    severity: MaintenanceSeverity.MEDIUM,
    estimatedTime: 90,
    estimatedCost: { min: 150, max: 250 },
  },
  PM005: {
    code: 'PM005',
    description: 'Coolant System Flush',
    category: 'preventive',
    serviceType: ServiceType.ROUTINE,
    severity: MaintenanceSeverity.MEDIUM,
    estimatedTime: 75,
    estimatedCost: { min: 120, max: 180 },
  },

  // Corrective Maintenance
  CM001: {
    code: 'CM001',
    description: 'Brake Pad Replacement',
    category: 'corrective',
    serviceType: ServiceType.REPAIR,
    severity: MaintenanceSeverity.HIGH,
    estimatedTime: 120,
    estimatedCost: { min: 250, max: 400 },
  },
  CM002: {
    code: 'CM002',
    description: 'Battery Replacement',
    category: 'corrective',
    serviceType: ServiceType.REPAIR,
    severity: MaintenanceSeverity.MEDIUM,
    estimatedTime: 45,
    estimatedCost: { min: 100, max: 180 },
  },
  CM003: {
    code: 'CM003',
    description: 'Engine Diagnostic and Repair',
    category: 'corrective',
    serviceType: ServiceType.REPAIR,
    severity: MaintenanceSeverity.CRITICAL,
    estimatedTime: 240,
    estimatedCost: { min: 500, max: 1500 },
  },
  CM004: {
    code: 'CM004',
    description: 'Transmission Repair',
    category: 'corrective',
    serviceType: ServiceType.REPAIR,
    severity: MaintenanceSeverity.CRITICAL,
    estimatedTime: 480,
    estimatedCost: { min: 1500, max: 4000 },
  },

  // Emergency Maintenance
  EM001: {
    code: 'EM001',
    description: 'Engine Overheating - Emergency Coolant',
    category: 'emergency',
    serviceType: ServiceType.EMERGENCY,
    severity: MaintenanceSeverity.CRITICAL,
    estimatedTime: 60,
    estimatedCost: { min: 200, max: 500 },
  },
  EM002: {
    code: 'EM002',
    description: 'Brake System Failure',
    category: 'emergency',
    serviceType: ServiceType.EMERGENCY,
    severity: MaintenanceSeverity.CRITICAL,
    estimatedTime: 180,
    estimatedCost: { min: 400, max: 800 },
  },
  EM003: {
    code: 'EM003',
    description: 'Electrical System Failure',
    category: 'emergency',
    serviceType: ServiceType.EMERGENCY,
    severity: MaintenanceSeverity.CRITICAL,
    estimatedTime: 120,
    estimatedCost: { min: 300, max: 700 },
  },
};

// Maintenance Severity Levels and Response Requirements
export const SEVERITY_LEVELS = {
  [MaintenanceSeverity.LOW]: {
    level: MaintenanceSeverity.LOW,
    description: 'Routine maintenance - can be scheduled normally',
    urgency: UrgencyLevel.LOW,
    maxWaitDays: 30,
    notificationRequired: false,
    escalationRequired: false,
    color: '#4CAF50',
  },
  [MaintenanceSeverity.MEDIUM]: {
    level: MaintenanceSeverity.MEDIUM,
    description: 'Moderate issue - should be addressed soon',
    urgency: UrgencyLevel.MODERATE,
    maxWaitDays: 7,
    notificationRequired: true,
    escalationRequired: false,
    color: '#FF9800',
  },
  [MaintenanceSeverity.HIGH]: {
    level: MaintenanceSeverity.HIGH,
    description: 'Significant issue - requires prompt attention',
    urgency: UrgencyLevel.URGENT,
    maxWaitDays: 3,
    notificationRequired: true,
    escalationRequired: true,
    color: '#FF5722',
  },
  [MaintenanceSeverity.CRITICAL]: {
    level: MaintenanceSeverity.CRITICAL,
    description: 'Critical issue - immediate attention required',
    urgency: UrgencyLevel.IMMEDIATE,
    maxWaitDays: 1,
    notificationRequired: true,
    escalationRequired: true,
    color: '#F44336',
  },
};

// Root Cause Analysis Categories
export const RCA_CATEGORIES = {
  DESIGN: {
    category: 'design',
    description: 'Design-related issues',
    subcategories: [
      'inadequate_specifications',
      'material_selection',
      'tolerance_issues',
      'stress_analysis_errors',
      'environmental_factors_not_considered',
    ],
    impactAreas: ['safety', 'reliability', 'performance'],
    typicalCAPATypes: [CAPAType.DESIGN_CHANGE, CAPAType.PREVENTIVE],
  },
  MANUFACTURING: {
    category: 'manufacturing',
    description: 'Manufacturing process issues',
    subcategories: [
      'process_variation',
      'tooling_problems',
      'quality_control_gaps',
      'operator_error',
      'equipment_malfunction',
    ],
    impactAreas: ['quality', 'consistency', 'cost'],
    typicalCAPATypes: [CAPAType.CORRECTIVE, CAPAType.PROCESS_IMPROVEMENT],
  },
  SUPPLIER: {
    category: 'supplier',
    description: 'Supplier-related issues',
    subcategories: [
      'incoming_inspection_failure',
      'supplier_process_issues',
      'material_defects',
      'delivery_problems',
      'specification_deviations',
    ],
    impactAreas: ['quality', 'delivery', 'cost'],
    typicalCAPATypes: [CAPAType.CORRECTIVE, CAPAType.PREVENTIVE],
  },
  USAGE: {
    category: 'usage',
    description: 'Customer usage patterns',
    subcategories: [
      'operating_conditions_exceeded',
      'maintenance_neglect',
      'improper_operation',
      'environmental_factors',
      'wear_and_tear',
    ],
    impactAreas: ['durability', 'customer_satisfaction'],
    typicalCAPATypes: [CAPAType.PREVENTIVE, CAPAType.DESIGN_CHANGE],
  },
  MAINTENANCE: {
    category: 'maintenance',
    description: 'Maintenance-related issues',
    subcategories: [
      'inadequate_maintenance_schedule',
      'incorrect_procedures',
      'technician_error',
      'parts_availability',
      'service_center_capacity',
    ],
    impactAreas: ['reliability', 'customer_satisfaction', 'cost'],
    typicalCAPATypes: [CAPAType.CORRECTIVE, CAPAType.PROCESS_IMPROVEMENT],
  },
};

// CAPA (Corrective and Preventive Action) Templates
export const CAPA_TEMPLATES = {
  [CAPAType.IMMEDIATE]: {
    type: CAPAType.IMMEDIATE,
    description: 'Immediate containment action',
    typical_timeline: '24-48 hours',
    approval_required: true,
    cost_threshold: 10000,
    actions: [
      'isolate_affected_products',
      'notify_customers',
      'implement_temporary_fix',
      'increase_inspection_frequency',
    ],
  },
  [CAPAType.CORRECTIVE]: {
    type: CAPAType.CORRECTIVE,
    description: 'Corrective action to address root cause',
    typical_timeline: '2-4 weeks',
    approval_required: true,
    cost_threshold: 50000,
    actions: [
      'fix_root_cause',
      'update_procedures',
      'retrain_personnel',
      'modify_processes',
    ],
  },
  [CAPAType.PREVENTIVE]: {
    type: CAPAType.PREVENTIVE,
    description: 'Preventive action to avoid recurrence',
    typical_timeline: '1-3 months',
    approval_required: true,
    cost_threshold: 100000,
    actions: [
      'improve_design',
      'enhance_testing',
      'update_specifications',
      'implement_monitoring',
    ],
  },
  [CAPAType.DESIGN_CHANGE]: {
    type: CAPAType.DESIGN_CHANGE,
    description: 'Engineering design change',
    typical_timeline: '3-6 months',
    approval_required: true,
    cost_threshold: 250000,
    actions: [
      'redesign_component',
      'update_drawings',
      'revalidate_design',
      'update_manufacturing_process',
    ],
  },
  [CAPAType.PROCESS_IMPROVEMENT]: {
    type: CAPAType.PROCESS_IMPROVEMENT,
    description: 'Manufacturing process improvement',
    typical_timeline: '1-2 months',
    approval_required: false,
    cost_threshold: 25000,
    actions: [
      'optimize_process_parameters',
      'improve_quality_controls',
      'enhance_training',
      'update_work_instructions',
    ],
  },
};

// Manufacturing Defect Patterns
export const DEFECT_PATTERNS = {
  SYSTEMATIC: {
    pattern: 'systematic',
    description: 'Consistent defects across production batches',
    indicators: [
      'same_failure_mode',
      'consistent_timing',
      'specific_production_line',
      'same_shift_pattern',
    ],
    likelihood_causes: ['process_issue', 'tooling_problem', 'material_defect'],
  },
  INTERMITTENT: {
    pattern: 'intermittent',
    description: 'Sporadic defects with no clear pattern',
    indicators: [
      'random_occurrence',
      'varying_symptoms',
      'different_production_times',
      'multiple_root_causes',
    ],
    likelihood_causes: ['operator_variability', 'environmental_factors', 'equipment_wear'],
  },
  TREND: {
    pattern: 'trend',
    description: 'Gradual increase in defect rates',
    indicators: [
      'increasing_frequency',
      'degrading_performance',
      'time_based_correlation',
      'wear_related_symptoms',
    ],
    likelihood_causes: ['tool_wear', 'process_drift', 'material_aging'],
  },
  CLUSTER: {
    pattern: 'cluster',
    description: 'Defects clustered in specific groups',
    indicators: [
      'batch_correlation',
      'geographical_clustering',
      'time_period_clustering',
      'supplier_correlation',
    ],
    likelihood_causes: ['batch_contamination', 'supplier_issue', 'storage_problem'],
  },
};

// Quality Metrics and Thresholds
export const QUALITY_THRESHOLDS = {
  defectRate: {
    excellent: 0.001, // 0.1%
    good: 0.005, // 0.5%
    acceptable: 0.01, // 1.0%
    poor: 0.05, // 5.0%
  },
  customerComplaints: {
    excellent: 0.01, // 1%
    good: 0.03, // 3%
    acceptable: 0.05, // 5%
    poor: 0.10, // 10%
  },
  warrantyReturns: {
    excellent: 0.005, // 0.5%
    good: 0.015, // 1.5%
    acceptable: 0.03, // 3.0%
    poor: 0.06, // 6.0%
  },
  fieldFailures: {
    excellent: 0.001, // 0.1%
    good: 0.003, // 0.3%
    acceptable: 0.008, // 0.8%
    poor: 0.02, // 2.0%
  },
};

// Maintenance Priority Scoring
export const PRIORITY_SCORING = {
  safety: {
    weight: 10,
    factors: ['brake_system', 'steering', 'airbags', 'seatbelts', 'lighting'],
  },
  reliability: {
    weight: 7,
    factors: ['engine', 'transmission', 'electrical', 'fuel_system'],
  },
  performance: {
    weight: 5,
    factors: ['acceleration', 'fuel_economy', 'handling', 'comfort'],
  },
  cost: {
    weight: 3,
    factors: ['repair_cost', 'downtime_cost', 'customer_impact'],
  },
};

// Service Labor Rates (per hour)
export const LABOR_RATES = {
  diagnostic: 120,
  routine_maintenance: 95,
  engine_repair: 140,
  transmission_repair: 160,
  electrical_repair: 135,
  body_work: 85,
  specialty_work: 180,
};

// Parts Cost Multipliers
export const PARTS_MULTIPLIERS = {
  oem: 1.0,
  aftermarket: 0.7,
  remanufactured: 0.6,
  used: 0.4,
};

export const MAINTENANCE_CATEGORIES = {
  PREVENTIVE: 'preventive',
  CORRECTIVE: 'corrective',
  PREDICTIVE: 'predictive',
  EMERGENCY: 'emergency',
} as const;