// UEBA (User and Entity Behavior Analytics) security patterns and anomaly detection rules

import { AnomalyType, SecuritySeverity, SecurityAction, EntityType } from '../types';

// Security Baseline Patterns
export const BASELINE_PATTERNS = {
  USER_BEHAVIOR: {
    normal_login_hours: {
      start: '07:00',
      end: '19:00',
      timezone: 'local',
    },
    typical_session_duration: {
      min: 5, // minutes
      max: 480, // 8 hours
      average: 120, // 2 hours
    },
    access_frequency: {
      daily_sessions: { min: 1, max: 8, average: 3 },
      weekly_sessions: { min: 5, max: 40, average: 15 },
    },
    geographic_patterns: {
      primary_locations: ['office', 'home', 'mobile'],
      suspicious_distance_threshold: 500, // miles from normal location
    },
  },
  
  SYSTEM_ACCESS: {
    data_access_volume: {
      normal_records_per_hour: { min: 10, max: 500 },
      bulk_access_threshold: 1000,
    },
    api_request_patterns: {
      normal_requests_per_minute: { min: 1, max: 60 },
      burst_threshold: 200,
    },
    file_operations: {
      normal_downloads_per_session: { min: 0, max: 50 },
      suspicious_download_size: 100, // MB
    },
  },
  
  APPLICATION_USAGE: {
    feature_access_patterns: {
      diagnostic_tools: { frequency: 'high', users: 'technicians' },
      customer_data: { frequency: 'medium', users: 'service_advisors' },
      financial_data: { frequency: 'low', users: 'managers' },
    },
    navigation_patterns: {
      typical_workflow_steps: 5,
      max_concurrent_sessions: 3,
    },
  },
};

// Anomaly Detection Rules
export const ANOMALY_RULES = {
  TIME_BASED: {
    OFF_HOURS_ACCESS: {
      rule_id: 'TIME_001',
      name: 'Off-Hours System Access',
      description: 'Access outside normal business hours',
      severity: SecuritySeverity.MEDIUM,
      conditions: {
        time_range: { before: '06:00', after: '20:00' },
        weekends: true,
        holidays: true,
      },
      threshold: 0.7,
      action: SecurityAction.ALERT,
    },
    
    UNUSUAL_SESSION_DURATION: {
      rule_id: 'TIME_002',
      name: 'Abnormal Session Duration',
      description: 'Session duration significantly different from baseline',
      severity: SecuritySeverity.LOW,
      conditions: {
        duration_multiplier: 3, // 3x normal duration
        minimum_duration: 600, // 10 minutes
      },
      threshold: 0.6,
      action: SecurityAction.MONITOR,
    },
  },
  
  VOLUME_BASED: {
    EXCESSIVE_DATA_ACCESS: {
      rule_id: 'VOL_001',
      name: 'Excessive Data Access',
      description: 'Unusually high volume of data access',
      severity: SecuritySeverity.HIGH,
      conditions: {
        records_threshold: 5000, // per hour
        cumulative_threshold: 20000, // per day
      },
      threshold: 0.8,
      action: SecurityAction.BLOCK,
    },
    
    BULK_DOWNLOAD: {
      rule_id: 'VOL_002',
      name: 'Bulk Data Download',
      description: 'Large volume of data downloaded',
      severity: SecuritySeverity.HIGH,
      conditions: {
        size_threshold: 500, // MB
        file_count_threshold: 100,
      },
      threshold: 0.9,
      action: SecurityAction.QUARANTINE,
    },
  },
  
  BEHAVIORAL: {
    PRIVILEGE_ESCALATION: {
      rule_id: 'BEH_001',
      name: 'Privilege Escalation Attempt',
      description: 'Attempt to access unauthorized resources',
      severity: SecuritySeverity.CRITICAL,
      conditions: {
        role_violation: true,
        permission_boundary_cross: true,
      },
      threshold: 0.95,
      action: SecurityAction.BLOCK,
    },
    
    UNUSUAL_NAVIGATION: {
      rule_id: 'BEH_002',
      name: 'Unusual Navigation Pattern',
      description: 'Navigation pattern deviates from normal workflow',
      severity: SecuritySeverity.MEDIUM,
      conditions: {
        workflow_deviation_score: 0.7,
        rapid_navigation: true,
      },
      threshold: 0.6,
      action: SecurityAction.MONITOR,
    },
  },
  
  GEOGRAPHIC: {
    IMPOSSIBLE_TRAVEL: {
      rule_id: 'GEO_001',
      name: 'Impossible Travel',
      description: 'Access from geographically impossible locations',
      severity: SecuritySeverity.HIGH,
      conditions: {
        distance_threshold: 1000, // miles
        time_threshold: 120, // minutes
      },
      threshold: 0.9,
      action: SecurityAction.BLOCK,
    },
    
    SUSPICIOUS_LOCATION: {
      rule_id: 'GEO_002',
      name: 'Access from Suspicious Location',
      description: 'Access from known risky geographic locations',
      severity: SecuritySeverity.MEDIUM,
      conditions: {
        blacklisted_countries: ['suspicious_country_codes'],
        tor_exit_nodes: true,
        vpn_detection: true,
      },
      threshold: 0.7,
      action: SecurityAction.ALERT,
    },
  },
};

// Risk Scoring Models
export const RISK_SCORING = {
  FACTORS: {
    time_anomaly: { weight: 0.15, max_score: 10 },
    volume_anomaly: { weight: 0.25, max_score: 20 },
    behavioral_anomaly: { weight: 0.30, max_score: 30 },
    geographic_anomaly: { weight: 0.20, max_score: 20 },
    historical_violations: { weight: 0.10, max_score: 10 },
  },
  
  THRESHOLDS: {
    low_risk: { min: 0, max: 25 },
    medium_risk: { min: 26, max: 60 },
    high_risk: { min: 61, max: 85 },
    critical_risk: { min: 86, max: 100 },
  },
  
  DECAY_RATES: {
    recent_events: 1.0, // No decay for events < 24 hours
    daily_decay: 0.9, // 10% decay per day
    weekly_decay: 0.7, // 30% decay per week
    monthly_decay: 0.5, // 50% decay per month
  },
};

// Entity Profiles
export const ENTITY_PROFILES = {
  [EntityType.USER]: {
    attributes: [
      'role',
      'department',
      'security_clearance',
      'login_frequency',
      'access_patterns',
      'geographic_baseline',
    ],
    risk_factors: [
      'privileged_access',
      'external_contractor',
      'recent_role_change',
      'disciplinary_action',
    ],
  },
  
  [EntityType.DEVICE]: {
    attributes: [
      'device_type',
      'operating_system',
      'security_compliance',
      'location',
      'network_segment',
    ],
    risk_factors: [
      'unmanaged_device',
      'outdated_security',
      'suspicious_software',
      'network_anomaly',
    ],
  },
  
  [EntityType.APPLICATION]: {
    attributes: [
      'criticality_level',
      'data_classification',
      'user_base',
      'integration_points',
      'update_frequency',
    ],
    risk_factors: [
      'known_vulnerabilities',
      'privilege_escalation_risk',
      'data_exposure_risk',
      'third_party_dependencies',
    ],
  },
  
  [EntityType.SYSTEM]: {
    attributes: [
      'system_criticality',
      'data_sensitivity',
      'network_exposure',
      'security_controls',
      'monitoring_coverage',
    ],
    risk_factors: [
      'internet_facing',
      'legacy_system',
      'insufficient_logging',
      'weak_authentication',
    ],
  },
};

// Security Event Classifications
export const EVENT_CLASSIFICATIONS = {
  [AnomalyType.DATA_ACCESS]: {
    type: AnomalyType.DATA_ACCESS,
    description: 'Unusual data access patterns',
    indicators: [
      'bulk_data_retrieval',
      'sensitive_data_access',
      'cross_department_access',
      'unauthorized_queries',
    ],
    typical_severity: SecuritySeverity.HIGH,
    investigation_priority: 'high',
  },
  
  [AnomalyType.UNUSUAL_BEHAVIOR]: {
    type: AnomalyType.UNUSUAL_BEHAVIOR,
    description: 'Behavior deviating from established patterns',
    indicators: [
      'off_hours_activity',
      'unusual_navigation',
      'rapid_actions',
      'automated_behavior',
    ],
    typical_severity: SecuritySeverity.MEDIUM,
    investigation_priority: 'medium',
  },
  
  [AnomalyType.PRIVILEGE_ESCALATION]: {
    type: AnomalyType.PRIVILEGE_ESCALATION,
    description: 'Attempts to gain unauthorized privileges',
    indicators: [
      'role_boundary_violation',
      'administrative_access_attempt',
      'permission_enumeration',
      'exploit_attempt',
    ],
    typical_severity: SecuritySeverity.CRITICAL,
    investigation_priority: 'critical',
  },
  
  [AnomalyType.DATA_EXFILTRATION]: {
    type: AnomalyType.DATA_EXFILTRATION,
    description: 'Potential unauthorized data removal',
    indicators: [
      'large_downloads',
      'external_transfers',
      'encrypted_communications',
      'storage_device_usage',
    ],
    typical_severity: SecuritySeverity.CRITICAL,
    investigation_priority: 'critical',
  },
  
  [AnomalyType.SYSTEM_COMPROMISE]: {
    type: AnomalyType.SYSTEM_COMPROMISE,
    description: 'Indicators of system compromise',
    indicators: [
      'malware_signatures',
      'command_injection',
      'unauthorized_processes',
      'network_backdoors',
    ],
    typical_severity: SecuritySeverity.CRITICAL,
    investigation_priority: 'immediate',
  },
  
  [AnomalyType.UNAUTHORIZED_ACCESS]: {
    type: AnomalyType.UNAUTHORIZED_ACCESS,
    description: 'Access by unauthorized entities',
    indicators: [
      'failed_authentication_patterns',
      'account_takeover',
      'shared_credential_usage',
      'impossible_geography',
    ],
    typical_severity: SecuritySeverity.HIGH,
    investigation_priority: 'high',
  },
};

// Machine Learning Model Parameters
export const ML_MODEL_CONFIG = {
  ALGORITHMS: {
    isolation_forest: {
      contamination: 0.05, // Expected anomaly rate
      n_estimators: 100,
      random_state: 42,
    },
    local_outlier_factor: {
      n_neighbors: 20,
      contamination: 0.05,
      algorithm: 'auto',
    },
    one_class_svm: {
      kernel: 'rbf',
      gamma: 'scale',
      nu: 0.05, // Fraction of outliers
    },
  },
  
  FEATURE_ENGINEERING: {
    time_features: [
      'hour_of_day',
      'day_of_week',
      'is_weekend',
      'is_holiday',
    ],
    behavioral_features: [
      'session_duration',
      'actions_per_minute',
      'unique_pages_visited',
      'data_volume_accessed',
    ],
    contextual_features: [
      'user_role',
      'device_type',
      'location_risk_score',
      'recent_violations',
    ],
  },
  
  MODEL_EVALUATION: {
    metrics: [
      'precision',
      'recall',
      'f1_score',
      'false_positive_rate',
    ],
    validation_split: 0.2,
    cross_validation_folds: 5,
    retraining_frequency: 'weekly',
  },
};

// Incident Response Workflows
export const INCIDENT_RESPONSE = {
  SEVERITY_WORKFLOWS: {
    [SecuritySeverity.LOW]: {
      response_time: '4 hours',
      escalation_levels: 1,
      notification_required: false,
      auto_remediation: true,
    },
    [SecuritySeverity.MEDIUM]: {
      response_time: '2 hours',
      escalation_levels: 2,
      notification_required: true,
      auto_remediation: false,
    },
    [SecuritySeverity.HIGH]: {
      response_time: '30 minutes',
      escalation_levels: 3,
      notification_required: true,
      auto_remediation: false,
    },
    [SecuritySeverity.CRITICAL]: {
      response_time: '15 minutes',
      escalation_levels: 4,
      notification_required: true,
      auto_remediation: true,
    },
  },
  
  RESPONSE_ACTIONS: {
    [SecurityAction.MONITOR]: {
      action: SecurityAction.MONITOR,
      description: 'Increase monitoring frequency',
      automated: true,
      user_impact: 'none',
    },
    [SecurityAction.ALERT]: {
      action: SecurityAction.ALERT,
      description: 'Generate security alert',
      automated: true,
      user_impact: 'none',
    },
    [SecurityAction.BLOCK]: {
      action: SecurityAction.BLOCK,
      description: 'Block suspicious activity',
      automated: true,
      user_impact: 'high',
    },
    [SecurityAction.QUARANTINE]: {
      action: SecurityAction.QUARANTINE,
      description: 'Isolate affected entity',
      automated: false,
      user_impact: 'critical',
    },
    [SecurityAction.INVESTIGATE]: {
      action: SecurityAction.INVESTIGATE,
      description: 'Initiate security investigation',
      automated: false,
      user_impact: 'none',
    },
  },
};