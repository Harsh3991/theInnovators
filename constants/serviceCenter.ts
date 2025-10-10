// Service center capacities, time slots, and location data

import { ServiceType, TimeSlot, OperatingHours } from '../types';

// Standard Operating Hours Templates
export const OPERATING_HOURS_TEMPLATES = {
  STANDARD: {
    monday: { open: '08:00', close: '18:00', isOpen: true },
    tuesday: { open: '08:00', close: '18:00', isOpen: true },
    wednesday: { open: '08:00', close: '18:00', isOpen: true },
    thursday: { open: '08:00', close: '18:00', isOpen: true },
    friday: { open: '08:00', close: '18:00', isOpen: true },
    saturday: { open: '08:00', close: '16:00', isOpen: true },
    sunday: { open: '00:00', close: '00:00', isOpen: false },
  } as OperatingHours,
  
  EXTENDED: {
    monday: { open: '07:00', close: '19:00', isOpen: true },
    tuesday: { open: '07:00', close: '19:00', isOpen: true },
    wednesday: { open: '07:00', close: '19:00', isOpen: true },
    thursday: { open: '07:00', close: '19:00', isOpen: true },
    friday: { open: '07:00', close: '19:00', isOpen: true },
    saturday: { open: '07:00', close: '17:00', isOpen: true },
    sunday: { open: '09:00', close: '15:00', isOpen: true },
  } as OperatingHours,
  
  DEALERSHIP: {
    monday: { open: '07:30', close: '18:30', isOpen: true },
    tuesday: { open: '07:30', close: '18:30', isOpen: true },
    wednesday: { open: '07:30', close: '18:30', isOpen: true },
    thursday: { open: '07:30', close: '18:30', isOpen: true },
    friday: { open: '07:30', close: '18:30', isOpen: true },
    saturday: { open: '08:00', close: '17:00', isOpen: true },
    sunday: { open: '00:00', close: '00:00', isOpen: false },
  } as OperatingHours,
  
  EMERGENCY: {
    monday: { open: '00:00', close: '23:59', isOpen: true },
    tuesday: { open: '00:00', close: '23:59', isOpen: true },
    wednesday: { open: '00:00', close: '23:59', isOpen: true },
    thursday: { open: '00:00', close: '23:59', isOpen: true },
    friday: { open: '00:00', close: '23:59', isOpen: true },
    saturday: { open: '00:00', close: '23:59', isOpen: true },
    sunday: { open: '00:00', close: '23:59', isOpen: true },
  } as OperatingHours,
};

// Service Bay Configurations
export const SERVICE_BAY_TYPES = {
  GENERAL: {
    type: 'general',
    services: [ServiceType.ROUTINE, ServiceType.INSPECTION],
    equipment: ['lift', 'basic_tools', 'diagnostic_scanner'],
    timeMultiplier: 1.0,
  },
  DIAGNOSTIC: {
    type: 'diagnostic',
    services: [ServiceType.REPAIR, ServiceType.INSPECTION],
    equipment: ['advanced_diagnostic', 'oscilloscope', 'multimeter'],
    timeMultiplier: 1.2,
  },
  HEAVY_REPAIR: {
    type: 'heavy_repair',
    services: [ServiceType.REPAIR, ServiceType.EMERGENCY],
    equipment: ['heavy_lift', 'engine_hoist', 'transmission_jack'],
    timeMultiplier: 1.5,
  },
  QUICK_SERVICE: {
    type: 'quick_service',
    services: [ServiceType.ROUTINE],
    equipment: ['oil_drain', 'tire_machine', 'basic_tools'],
    timeMultiplier: 0.8,
  },
  SPECIALTY: {
    type: 'specialty',
    services: [ServiceType.REPAIR, ServiceType.RECALL],
    equipment: ['specialized_tools', 'manufacturer_equipment'],
    timeMultiplier: 2.0,
  },
};

// Service Center Classifications
export const SERVICE_CENTER_TYPES = {
  DEALERSHIP: {
    type: 'dealership',
    advantages: [
      'OEM parts guaranteed',
      'Factory-trained technicians',
      'Warranty coverage',
      'Latest diagnostic equipment',
    ],
    specializations: ['warranty_work', 'recalls', 'technical_bulletins'],
    certifications: ['manufacturer_certified', 'ase_certified'],
    costMultiplier: 1.3,
  },
  
  INDEPENDENT: {
    type: 'independent',
    advantages: [
      'Competitive pricing',
      'Personalized service',
      'Flexible scheduling',
      'Multi-brand expertise',
    ],
    specializations: ['general_repair', 'maintenance', 'diagnostics'],
    certifications: ['ase_certified', 'state_licensed'],
    costMultiplier: 1.0,
  },
  
  CHAIN: {
    type: 'chain',
    advantages: [
      'Standardized procedures',
      'Nationwide warranty',
      'Consistent quality',
      'Extended hours',
    ],
    specializations: ['routine_maintenance', 'quick_service', 'tires_brakes'],
    certifications: ['company_certified', 'ase_certified'],
    costMultiplier: 1.1,
  },
  
  SPECIALTY: {
    type: 'specialty',
    advantages: [
      'Expert knowledge',
      'Specialized equipment',
      'High-end service',
      'Performance tuning',
    ],
    specializations: ['performance', 'luxury_vehicles', 'classic_cars'],
    certifications: ['specialty_certified', 'manufacturer_authorized'],
    costMultiplier: 1.8,
  },
  
  MOBILE: {
    type: 'mobile',
    advantages: [
      'Convenience',
      'No travel required',
      'Flexible scheduling',
      'Time-saving',
    ],
    specializations: ['basic_maintenance', 'diagnostics', 'emergency_service'],
    certifications: ['mobile_certified', 'insured_bonded'],
    costMultiplier: 1.2,
  },
};

// Capacity Planning Parameters
export const CAPACITY_PARAMETERS = {
  UTILIZATION_TARGETS: {
    optimal: 0.85, // 85% utilization is optimal
    maximum: 0.95, // 95% is maximum sustainable
    minimum: 0.60, // Below 60% is underutilized
  },
  
  BUFFER_TIMES: {
    routine: 15, // minutes buffer for routine services
    repair: 30, // minutes buffer for repairs
    diagnostic: 45, // minutes buffer for diagnostics
    emergency: 0, // no buffer for emergency services
  },
  
  SCHEDULING_RULES: {
    maxAdvanceBooking: 90, // days
    minAdvanceBooking: 1, // hours
    emergencySlots: 0.10, // 10% of capacity reserved for emergencies
    walkInSlots: 0.05, // 5% of capacity for walk-ins
  },
  
  WORKLOAD_FACTORS: {
    technician_efficiency: {
      novice: 0.7,
      experienced: 1.0,
      expert: 1.3,
      master: 1.5,
    },
    equipment_condition: {
      new: 1.0,
      good: 0.95,
      fair: 0.85,
      poor: 0.70,
    },
    service_complexity: {
      routine: 1.0,
      moderate: 1.3,
      complex: 1.8,
      critical: 2.5,
    },
  },
};

// Geographic Service Areas
export const SERVICE_REGIONS = {
  NORTHEAST: {
    region: 'northeast',
    states: ['NY', 'NJ', 'PA', 'CT', 'MA', 'VT', 'NH', 'ME', 'RI'],
    characteristics: {
      seasonality: 'high', // Winter weather impact
      density: 'high', // Population density
      traffic: 'heavy', // Traffic patterns
      costOfLiving: 'high',
    },
  },
  
  SOUTHEAST: {
    region: 'southeast',
    states: ['FL', 'GA', 'SC', 'NC', 'VA', 'TN', 'KY', 'AL', 'MS', 'AR', 'LA'],
    characteristics: {
      seasonality: 'low',
      density: 'medium',
      traffic: 'moderate',
      costOfLiving: 'medium',
    },
  },
  
  MIDWEST: {
    region: 'midwest',
    states: ['OH', 'MI', 'IN', 'IL', 'WI', 'MN', 'IA', 'MO', 'ND', 'SD', 'NE', 'KS'],
    characteristics: {
      seasonality: 'high',
      density: 'medium',
      traffic: 'light',
      costOfLiving: 'low',
    },
  },
  
  SOUTHWEST: {
    region: 'southwest',
    states: ['TX', 'OK', 'NM', 'AZ'],
    characteristics: {
      seasonality: 'low',
      density: 'medium',
      traffic: 'moderate',
      costOfLiving: 'medium',
    },
  },
  
  WEST: {
    region: 'west',
    states: ['CA', 'NV', 'UT', 'CO', 'WY', 'MT', 'ID', 'WA', 'OR', 'AK', 'HI'],
    characteristics: {
      seasonality: 'medium',
      density: 'varied',
      traffic: 'heavy',
      costOfLiving: 'high',
    },
  },
};

// Service Quality Standards
export const QUALITY_STANDARDS = {
  CUSTOMER_SATISFACTION: {
    target: 4.5, // out of 5.0
    minimum: 4.0,
    measurement: 'survey_rating',
    frequency: 'per_visit',
  },
  
  FIRST_TIME_FIX_RATE: {
    target: 0.95, // 95%
    minimum: 0.90, // 90%
    measurement: 'percentage',
    frequency: 'monthly',
  },
  
  ON_TIME_DELIVERY: {
    target: 0.98, // 98%
    minimum: 0.95, // 95%
    measurement: 'percentage',
    frequency: 'daily',
  },
  
  TECHNICIAN_CERTIFICATION: {
    target: 1.0, // 100% certified
    minimum: 0.80, // 80% certified
    measurement: 'percentage',
    frequency: 'quarterly',
  },
};

// Appointment Slot Configuration
export const TIME_SLOT_CONFIG = {
  DURATION_STANDARDS: {
    oil_change: 30,
    tire_rotation: 45,
    brake_inspection: 60,
    diagnostic: 90,
    brake_repair: 180,
    engine_repair: 240,
    transmission_repair: 480,
  },
  
  SLOT_INTERVALS: {
    quick_service: 15, // 15-minute intervals
    standard: 30, // 30-minute intervals
    major_repair: 60, // 1-hour intervals
  },
  
  BREAK_PERIODS: {
    lunch: { start: '12:00', end: '13:00' },
    morning_break: { start: '10:00', end: '10:15' },
    afternoon_break: { start: '15:00', end: '15:15' },
  },
};

// Service Center Performance Metrics
export const PERFORMANCE_KPIS = {
  EFFICIENCY: {
    billable_hours_ratio: { target: 0.75, unit: 'percentage' },
    average_repair_time: { target: 120, unit: 'minutes' },
    rework_rate: { target: 0.05, unit: 'percentage' },
  },
  
  CUSTOMER_METRICS: {
    wait_time: { target: 15, unit: 'minutes' },
    service_completion_variance: { target: 10, unit: 'percentage' },
    customer_retention: { target: 0.85, unit: 'percentage' },
  },
  
  FINANCIAL: {
    revenue_per_bay: { target: 500, unit: 'dollars_per_day' },
    gross_margin: { target: 0.65, unit: 'percentage' },
    cost_per_service: { target: 75, unit: 'dollars' },
  },
};

// Emergency Service Protocols
export const EMERGENCY_PROTOCOLS = {
  RESPONSE_TIMES: {
    critical_safety: 30, // minutes
    breakdown: 60, // minutes
    urgent_repair: 120, // minutes
  },
  
  TRIAGE_CATEGORIES: {
    immediate: {
      priority: 1,
      examples: ['brake_failure', 'engine_fire', 'steering_loss'],
      response_time: 30,
    },
    urgent: {
      priority: 2,
      examples: ['engine_overheating', 'transmission_failure', 'electrical_fire'],
      response_time: 60,
    },
    priority: {
      priority: 3,
      examples: ['check_engine_light', 'unusual_noise', 'performance_loss'],
      response_time: 120,
    },
  },
  
  ESCALATION_MATRIX: {
    level_1: 'service_advisor',
    level_2: 'service_manager',
    level_3: 'general_manager',
    level_4: 'corporate_support',
  },
};