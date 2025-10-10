// UEBA Monitor hook - User and Entity Behavior Analytics for security monitoring
import { useCallback, useEffect, useState } from 'react';
import { ANOMALY_RULES, RISK_SCORING } from '../constants/uebaPatterns';
import {
    AnomalyType,
    ApiResponse,
    EntityType,
    SecurityAction,
    SecurityPattern,
    SecuritySeverity,
    UEBAEvent,
} from '../types';

interface UEBAState {
  isMonitoring: boolean;
  totalEventsProcessed: number;
  anomaliesDetected: number;
  falsePositives: number;
  averageRiskScore: number;
}

interface UserBaseline {
  userId: string;
  normalHours: { start: number; end: number };
  typicalSessionDuration: number;
  averageDataAccess: number;
  commonLocations: string[];
  lastUpdated: Date;
}

interface SecurityMetrics {
  riskScore: number;
  threatLevel: SecuritySeverity;
  activeAlerts: number;
  behaviorScore: number;
}

export const useUebaMonitor = () => {
  const [state, setState] = useState<UEBAState>({
    isMonitoring: true,
    totalEventsProcessed: 0,
    anomaliesDetected: 0,
    falsePositives: 0,
    averageRiskScore: 0.25,
  });

  const [securityEvents, setSecurityEvents] = useState<UEBAEvent[]>([]);
  const [userBaselines, setUserBaselines] = useState<UserBaseline[]>([]);
  const [activePatterns, setActivePatterns] = useState<SecurityPattern[]>([]);

  // Load existing security events
  // Use static JSON import to avoid dynamic async-require resolution
  const securityLogs = require('../data/securityLogs.json') as any[];

  useEffect(() => {
    const loadSecurityEvents = async () => {
      try {
        const rawEvents = (securityLogs as any[]) || [];
        
        // Convert string dates to Date objects and ensure enum types
        const convertedEvents: UEBAEvent[] = rawEvents.map(event => ({
          ...event,
          timestamp: new Date(event.timestamp),
          anomalyType: event.anomalyType as AnomalyType,
          severity: event.severity as SecuritySeverity,
          actionTaken: event.actionTaken as SecurityAction,
          entityType: event.entityType as EntityType,
        }));
        
        setSecurityEvents(convertedEvents);
      } catch (error) {
        console.error('Failed to load security events:', error);
      }
    };
    loadSecurityEvents();
  }, []);

  // Initialize security patterns
  useEffect(() => {
    const initializePatterns = () => {
      const patterns: SecurityPattern[] = Object.entries(ANOMALY_RULES).flatMap(([category, rules]) => 
        Object.entries(rules).map(([ruleName, ruleConfig]) => ({
          id: ruleConfig.rule_id,
          name: ruleConfig.name,
          description: ruleConfig.description,
          rules: [{
            condition: category,
            operator: 'threshold',
            value: ruleConfig.threshold,
            weight: 1.0,
          }],
          threshold: ruleConfig.threshold,
          enabled: true,
          lastUpdated: new Date(),
        }))
      );
      
      setActivePatterns(patterns);
    };
    
    initializePatterns();
  }, []);

  // Analyze user behavior for anomalies
  const analyzeUserBehavior = useCallback((
    userId: string,
    sessionData: {
      loginTime: Date;
      sessionDuration: number;
      dataAccessed: number;
      location: string;
      actions: string[];
    }
  ): { anomalies: string[]; riskScore: number } => {
    const anomalies: string[] = [];
    let riskScore = 0;

    // Get user baseline (simulate if not found)
    let baseline = userBaselines.find(b => b.userId === userId);
    if (!baseline) {
      baseline = {
        userId,
        normalHours: { start: 8, end: 18 },
        typicalSessionDuration: 120, // 2 hours
        averageDataAccess: 50,
        commonLocations: ['office'],
        lastUpdated: new Date(),
      };
    }

    // Time-based analysis
    const loginHour = sessionData.loginTime.getHours();
    if (loginHour < baseline.normalHours.start || loginHour > baseline.normalHours.end) {
      anomalies.push('Off-hours access detected');
      riskScore += RISK_SCORING.FACTORS.time_anomaly.weight * RISK_SCORING.FACTORS.time_anomaly.max_score;
    }

    // Session duration analysis
    const durationRatio = sessionData.sessionDuration / baseline.typicalSessionDuration;
    if (durationRatio > 3) { // More than 3x normal duration
      anomalies.push('Unusually long session duration');
      riskScore += RISK_SCORING.FACTORS.behavioral_anomaly.weight * 15;
    }

    // Data access volume analysis
    const dataAccessRatio = sessionData.dataAccessed / baseline.averageDataAccess;
    if (dataAccessRatio > 5) { // More than 5x normal access
      anomalies.push('Excessive data access detected');
      riskScore += RISK_SCORING.FACTORS.volume_anomaly.weight * RISK_SCORING.FACTORS.volume_anomaly.max_score;
    }

    // Location analysis
    if (!baseline.commonLocations.includes(sessionData.location)) {
      anomalies.push('Access from unusual location');
      riskScore += RISK_SCORING.FACTORS.geographic_anomaly.weight * 15;
    }

    // Behavior pattern analysis
    const suspiciousActions = sessionData.actions.filter(action => 
      ['bulk_download', 'admin_access', 'privilege_escalation'].includes(action)
    );
    if (suspiciousActions.length > 0) {
      anomalies.push(`Suspicious actions: ${suspiciousActions.join(', ')}`);
      riskScore += RISK_SCORING.FACTORS.behavioral_anomaly.weight * suspiciousActions.length * 10;
    }

    return { anomalies, riskScore: Math.min(100, riskScore) };
  }, [userBaselines]);

  // Detect security anomalies using pattern matching
  const detectAnomalies = useCallback(async (
    entityId: string,
    entityType: EntityType,
    eventData: any
  ): Promise<ApiResponse<UEBAEvent[]>> => {
    try {
      const detectedEvents: UEBAEvent[] = [];

      // Apply relevant patterns based on entity type
      const relevantPatterns = activePatterns.filter(pattern => pattern.enabled);

      for (const pattern of relevantPatterns) {
        const ruleResult = evaluateSecurityRule(pattern, eventData);
        
        if (ruleResult.triggered) {
          const anomalyType = determineAnomalyType(pattern.name);
          const severity = calculateSeverity(ruleResult.score, pattern.threshold);
          
          const event: UEBAEvent = {
            id: `ueba_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date(),
            anomalyType,
            severity,
            entityId,
            entityType,
            description: `${pattern.description}: ${ruleResult.details}`,
            riskScore: ruleResult.score,
            actionTaken: determineSecurityAction(severity, ruleResult.score),
            investigationStatus: 'identified',
            falsePositive: false,
            mitigationSteps: generateMitigationSteps(anomalyType, severity),
          };

          detectedEvents.push(event);
        }
      }

      // Add events to state
      setSecurityEvents(prev => [...prev, ...detectedEvents]);
      
      setState(prev => ({
        ...prev,
        totalEventsProcessed: prev.totalEventsProcessed + 1,
        anomaliesDetected: prev.anomaliesDetected + detectedEvents.length,
        averageRiskScore: (prev.averageRiskScore + detectedEvents.reduce((sum, e) => sum + e.riskScore, 0) / Math.max(1, detectedEvents.length)) / 2,
      }));

      return {
        success: true,
        data: detectedEvents,
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Anomaly detection failed',
        timestamp: new Date(),
      };
    }
  }, [activePatterns]);

  // Evaluate security rule against event data
  const evaluateSecurityRule = (pattern: SecurityPattern, eventData: any): {
    triggered: boolean;
    score: number;
    details: string;
  } => {
    let score = 0;
    let details = '';
    
    // Simulate rule evaluation based on pattern name
    if (pattern.name.includes('Off-Hours')) {
      const hour = new Date().getHours();
      if (hour < 6 || hour > 20) {
        score = 0.7;
        details = `Access at ${hour}:00 outside normal business hours`;
      }
    } else if (pattern.name.includes('Excessive Data')) {
      if (eventData.dataVolume > 1000) {
        score = Math.min(1.0, eventData.dataVolume / 5000);
        details = `${eventData.dataVolume} records accessed in short timeframe`;
      }
    } else if (pattern.name.includes('Privilege Escalation')) {
      if (eventData.privilegeAttempt) {
        score = 0.9;
        details = 'Unauthorized privilege escalation attempt detected';
      }
    } else if (pattern.name.includes('Bulk Download')) {
      if (eventData.downloadSize > 100) { // MB
        score = Math.min(1.0, eventData.downloadSize / 500);
        details = `${eventData.downloadSize}MB bulk download detected`;
      }
    }

    return {
      triggered: score >= pattern.threshold,
      score,
      details: details || 'Pattern evaluation completed',
    };
  };

  // Determine anomaly type from pattern name
  const determineAnomalyType = (patternName: string): AnomalyType => {
    if (patternName.includes('Data') || patternName.includes('Access')) {
      return AnomalyType.DATA_ACCESS;
    } else if (patternName.includes('Privilege') || patternName.includes('Escalation')) {
      return AnomalyType.PRIVILEGE_ESCALATION;
    } else if (patternName.includes('Download') || patternName.includes('Exfiltration')) {
      return AnomalyType.DATA_EXFILTRATION;
    } else if (patternName.includes('System') || patternName.includes('Compromise')) {
      return AnomalyType.SYSTEM_COMPROMISE;
    } else if (patternName.includes('Unauthorized') || patternName.includes('Access')) {
      return AnomalyType.UNAUTHORIZED_ACCESS;
    } else {
      return AnomalyType.UNUSUAL_BEHAVIOR;
    }
  };

  // Calculate security severity based on score and threshold
  const calculateSeverity = (score: number, threshold: number): SecuritySeverity => {
    const normalizedScore = score / threshold;
    
    if (normalizedScore >= 3.0) {
      return SecuritySeverity.CRITICAL;
    } else if (normalizedScore >= 2.0) {
      return SecuritySeverity.HIGH;
    } else if (normalizedScore >= 1.5) {
      return SecuritySeverity.MEDIUM;
    } else {
      return SecuritySeverity.LOW;
    }
  };

  // Determine appropriate security action based on severity and risk score
  const determineSecurityAction = (severity: SecuritySeverity, riskScore: number): SecurityAction => {
    if (severity === SecuritySeverity.CRITICAL || riskScore > 0.9) {
      return SecurityAction.QUARANTINE;
    } else if (severity === SecuritySeverity.HIGH || riskScore > 0.7) {
      return SecurityAction.BLOCK;
    } else if (severity === SecuritySeverity.MEDIUM || riskScore > 0.5) {
      return SecurityAction.ALERT;
    } else if (riskScore > 0.3) {
      return SecurityAction.INVESTIGATE;
    } else {
      return SecurityAction.MONITOR;
    }
  };

  // Generate mitigation steps based on anomaly type and severity
  const generateMitigationSteps = (anomalyType: AnomalyType, severity: SecuritySeverity): string[] => {
    const steps: string[] = [];

    // Common steps based on severity
    if (severity === SecuritySeverity.CRITICAL) {
      steps.push('Immediate security team notification');
      steps.push('Isolate affected entity');
      steps.push('Preserve forensic evidence');
    } else if (severity === SecuritySeverity.HIGH) {
      steps.push('Security team alert');
      steps.push('Enhanced monitoring');
      steps.push('Restrict entity access');
    }

    // Specific steps based on anomaly type
    switch (anomalyType) {
      case AnomalyType.DATA_ACCESS:
        steps.push('Audit data access logs');
        steps.push('Verify business justification');
        break;
      case AnomalyType.PRIVILEGE_ESCALATION:
        steps.push('Review account permissions');
        steps.push('Validate role assignments');
        break;
      case AnomalyType.DATA_EXFILTRATION:
        steps.push('Network traffic analysis');
        steps.push('Data loss prevention review');
        break;
      case AnomalyType.SYSTEM_COMPROMISE:
        steps.push('Malware scan');
        steps.push('System integrity check');
        break;
      case AnomalyType.UNAUTHORIZED_ACCESS:
        steps.push('Identity verification');
        steps.push('Access control review');
        break;
      default:
        steps.push('Behavioral analysis');
        steps.push('Pattern investigation');
    }

    return steps;
  };

  // Calculate overall security metrics
  const calculateSecurityMetrics = useCallback((): SecurityMetrics => {
    const recentEvents = securityEvents.filter(
      event => new Date().getTime() - event.timestamp.getTime() < 24 * 60 * 60 * 1000 // Last 24 hours
    );

    const criticalEvents = recentEvents.filter(e => e.severity === SecuritySeverity.CRITICAL);
    const highEvents = recentEvents.filter(e => e.severity === SecuritySeverity.HIGH);
    
    // Calculate overall risk score
    const totalRiskScore = recentEvents.reduce((sum, event) => sum + event.riskScore, 0);
    const averageRiskScore = recentEvents.length > 0 ? totalRiskScore / recentEvents.length : 0;

    // Determine threat level
    let threatLevel: SecuritySeverity;
    if (criticalEvents.length > 0 || averageRiskScore > 0.8) {
      threatLevel = SecuritySeverity.CRITICAL;
    } else if (highEvents.length > 2 || averageRiskScore > 0.6) {
      threatLevel = SecuritySeverity.HIGH;
    } else if (recentEvents.length > 5 || averageRiskScore > 0.4) {
      threatLevel = SecuritySeverity.MEDIUM;
    } else {
      threatLevel = SecuritySeverity.LOW;
    }

    // Active alerts (unresolved events)
    const activeAlerts = securityEvents.filter(
      event => event.investigationStatus !== 'completed'
    ).length;

    // Behavior score (inverse of anomaly frequency)
    const behaviorScore = Math.max(0, 100 - (recentEvents.length * 10));

    return {
      riskScore: Math.round(averageRiskScore * 100),
      threatLevel,
      activeAlerts,
      behaviorScore,
    };
  }, [securityEvents]);

  // Mark event as false positive
  const markFalsePositive = useCallback((eventId: string): void => {
    setSecurityEvents(prev => 
      prev.map(event => 
        event.id === eventId 
          ? { ...event, falsePositive: true, investigationStatus: 'completed' }
          : event
      )
    );

    setState(prev => ({
      ...prev,
      falsePositives: prev.falsePositives + 1,
    }));
  }, []);

  // Update investigation status
  const updateInvestigationStatus = useCallback((eventId: string, status: string): void => {
    setSecurityEvents(prev => 
      prev.map(event => 
        event.id === eventId 
          ? { ...event, investigationStatus: status }
          : event
      )
    );
  }, []);

  // Get security performance metrics
  const getPerformanceMetrics = useCallback(() => {
    const securityMetrics = calculateSecurityMetrics();
    
    return {
      totalProcessed: state.totalEventsProcessed,
      anomaliesDetected: state.anomaliesDetected,
      falsePositiveRate: state.totalEventsProcessed > 0 ? state.falsePositives / state.totalEventsProcessed : 0,
      averageRiskScore: state.averageRiskScore,
      currentThreatLevel: securityMetrics.threatLevel,
      activeAlerts: securityMetrics.activeAlerts,
      isMonitoring: state.isMonitoring,
    };
  }, [state, calculateSecurityMetrics]);

  return {
    // State
    isMonitoring: state.isMonitoring,
    securityEvents,
    securityMetrics: calculateSecurityMetrics(),
    performanceMetrics: getPerformanceMetrics(),

    // Core functions
    detectAnomalies,
    analyzeUserBehavior,
    calculateSecurityMetrics,

    // Management functions
    markFalsePositive,
    updateInvestigationStatus,

    // Utility functions
    getPerformanceMetrics,
  };
};