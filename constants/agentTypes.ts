import { AgentType, AgentStatus, AgentPerformance } from '../types';

// Agent Configuration and Types
export const AGENT_TYPES = {
  MASTER: 'master' as const,
  DIAGNOSIS: 'diagnosis' as const,
  SCHEDULING: 'scheduling' as const,
  ENGAGEMENT: 'engagement' as const,
  FEEDBACK: 'feedback' as const,
  UEBA: 'ueba' as const,
};

// Master Agent Configuration
export const MASTER_AGENT_CONFIG = {
  id: 'master-agent-001',
  name: 'Master Orchestration Agent',
  maxConcurrentTasks: 10,
  heartbeatInterval: 5000, // 5 seconds
  failoverTimeout: 30000, // 30 seconds
  performanceThreshold: {
    minSuccessRate: 0.95,
    maxResponseTime: 2000, // 2 seconds
    maxErrorRate: 0.05,
  },
  retryPolicy: {
    maxRetries: 3,
    backoffMultiplier: 2,
    initialDelay: 1000,
  },
};

// Worker Agent Configurations
export const DIAGNOSIS_AGENT_CONFIG = {
  id: 'diagnosis-agent-001',
  name: 'Vehicle Health Diagnosis Agent',
  capabilities: [
    'sensor_analysis',
    'health_scoring',
    'anomaly_detection',
    'failure_prediction',
    'dtc_analysis',
  ],
  processingCapacity: 50, // vehicles per minute
  analysisTimeout: 10000, // 10 seconds per vehicle
  confidenceThreshold: 0.85,
  criticalThresholds: {
    engineTemp: 220, // Fahrenheit
    batteryVoltage: 11.5,
    oilPressure: 20, // PSI
    tirePressure: 25, // PSI minimum
    brakeWear: 10, // % remaining
  },
};

export const SCHEDULING_AGENT_CONFIG = {
  id: 'scheduling-agent-001',
  name: 'Service Appointment Scheduling Agent',
  capabilities: [
    'appointment_booking',
    'capacity_management',
    'conflict_resolution',
    'priority_scheduling',
    'resource_optimization',
  ],
  bookingHorizon: 90, // days in advance
  bufferTime: 30, // minutes between appointments
  urgencyLevels: {
    critical: { maxWaitDays: 1, priority: 10 },
    high: { maxWaitDays: 3, priority: 8 },
    medium: { maxWaitDays: 7, priority: 5 },
    low: { maxWaitDays: 14, priority: 2 },
  },
  optimizationFactors: {
    distance: 0.3,
    availability: 0.4,
    expertise: 0.2,
    cost: 0.1,
  },
};

export const ENGAGEMENT_AGENT_CONFIG = {
  id: 'engagement-agent-001',
  name: 'Customer Engagement Agent',
  capabilities: [
    'proactive_communication',
    'appointment_reminders',
    'service_notifications',
    'emergency_alerts',
    'satisfaction_surveys',
  ],
  communicationChannels: ['email', 'sms', 'voice', 'push_notification', 'in_app'],
  responseTimeout: 24, // hours
  reminderSchedule: {
    initial: 7, // days before service
    followup: 2, // days before service
    final: 4, // hours before service
  },
  escalationRules: {
    noResponse: { timeoutHours: 48, escalateTo: 'service_advisor' },
    critical: { timeoutHours: 2, escalateTo: 'emergency_line' },
  },
};

export const FEEDBACK_AGENT_CONFIG = {
  id: 'feedback-agent-001',
  name: 'RCA/CAPA Manufacturing Feedback Agent',
  capabilities: [
    'pattern_recognition',
    'root_cause_analysis',
    'capa_generation',
    'manufacturing_feedback',
    'quality_metrics',
  ],
  analysisWindow: 30, // days for pattern analysis
  minPatternOccurrences: 5,
  severityWeights: {
    safety: 10,
    reliability: 7,
    performance: 5,
    comfort: 3,
  },
  feedbackTargets: [
    'quality_engineering',
    'manufacturing_plant',
    'supplier_network',
    'design_team',
  ],
};

export const UEBA_AGENT_CONFIG = {
  id: 'ueba-agent-001',
  name: 'Security Anomaly Detection Agent',
  capabilities: [
    'behavioral_analysis',
    'anomaly_detection',
    'risk_scoring',
    'threat_assessment',
    'incident_response',
  ],
  monitoringScope: [
    'data_access_patterns',
    'user_behavior',
    'system_interactions',
    'network_traffic',
    'authentication_events',
  ],
  baselineWindow: 30, // days to establish baseline
  anomalyThresholds: {
    low: 0.3,
    medium: 0.6,
    high: 0.8,
    critical: 0.95,
  },
  responseActions: {
    monitor: 'continuous_observation',
    alert: 'notify_security_team',
    block: 'restrict_access',
    quarantine: 'isolate_entity',
  },
};

// Agent Performance Metrics
export const PERFORMANCE_METRICS = {
  healthCheck: {
    interval: 30000, // 30 seconds
    timeout: 5000, // 5 seconds
  },
  kpis: [
    'success_rate',
    'response_time',
    'throughput',
    'error_rate',
    'availability',
    'efficiency',
  ],
  alertThresholds: {
    successRate: 0.90,
    responseTime: 5000, // milliseconds
    errorRate: 0.10,
    availability: 0.95,
  },
};

// Agent Communication Protocols
export const COMMUNICATION_PROTOCOLS = {
  messageTypes: {
    TASK_REQUEST: 'task_request',
    TASK_RESPONSE: 'task_response',
    STATUS_UPDATE: 'status_update',
    ERROR_REPORT: 'error_report',
    HEARTBEAT: 'heartbeat',
    SHUTDOWN: 'shutdown',
  },
  priorities: {
    CRITICAL: 10,
    HIGH: 7,
    MEDIUM: 5,
    LOW: 2,
  },
  queueConfig: {
    maxSize: 1000,
    processingTimeout: 30000,
    retryAttempts: 3,
  },
};

// Agent State Management
export const AGENT_STATES = {
  INITIALIZING: 'initializing',
  ACTIVE: 'active',
  IDLE: 'idle',
  BUSY: 'busy',
  ERROR: 'error',
  MAINTENANCE: 'maintenance',
  SHUTDOWN: 'shutdown',
} as const;

// Default Agent Performance Template
export const DEFAULT_AGENT_PERFORMANCE: AgentPerformance = {
  successRate: 1.0,
  responseTime: 0,
  tasksCompleted: 0,
  errorCount: 0,
  efficiency: 1.0,
};

// Agent Error Codes
export const AGENT_ERROR_CODES = {
  TIMEOUT: 'AGENT_TIMEOUT',
  INVALID_INPUT: 'INVALID_INPUT',
  PROCESSING_ERROR: 'PROCESSING_ERROR',
  COMMUNICATION_FAILURE: 'COMMUNICATION_FAILURE',
  RESOURCE_UNAVAILABLE: 'RESOURCE_UNAVAILABLE',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
} as const;

// Escalation Matrix
export const ESCALATION_MATRIX = {
  [AGENT_TYPES.DIAGNOSIS]: {
    level1: 'senior_technician',
    level2: 'engineering_team',
    level3: 'manufacturer_support',
  },
  [AGENT_TYPES.SCHEDULING]: {
    level1: 'service_manager',
    level2: 'regional_coordinator',
    level3: 'operations_director',
  },
  [AGENT_TYPES.ENGAGEMENT]: {
    level1: 'customer_service_lead',
    level2: 'customer_experience_manager',
    level3: 'customer_relations_director',
  },
  [AGENT_TYPES.FEEDBACK]: {
    level1: 'quality_engineer',
    level2: 'manufacturing_manager',
    level3: 'chief_quality_officer',
  },
  [AGENT_TYPES.UEBA]: {
    level1: 'security_analyst',
    level2: 'security_manager',
    level3: 'chief_security_officer',
  },
};