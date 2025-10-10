// Feedback Agent hook - RCA/CAPA manufacturing feedback and analytics
import { useCallback, useEffect, useState } from 'react';
import { FEEDBACK_AGENT_CONFIG } from '../constants/agentTypes';
import {
    ApiResponse,
    CAPAType,
    CorrectiveAction,
    MaintenanceRecord,
    ManufacturingImpact,
    RCAInsight,
    RCAStatus,
    Vehicle,
} from '../types';

interface FeedbackState {
  isAnalyzing: boolean;
  totalPatternsDetected: number;
  rcaInsightsGenerated: number;
  capaActionsCreated: number;
  averageAnalysisTime: number;
}

interface DefectPattern {
  pattern: string;
  frequency: number;
  severity: number;
  affectedComponents: string[];
  commonCauses: string[];
  trending: 'up' | 'down' | 'stable';
}

interface ManufacturingFeedback {
  supplier: string;
  component: string;
  defectType: string;
  recommendation: string;
  priority: number;
  estimatedImpact: number;
}

export const useFeedbackAgent = () => {
  const [state, setState] = useState<FeedbackState>({
    isAnalyzing: false,
    totalPatternsDetected: 0,
    rcaInsightsGenerated: 0,
    capaActionsCreated: 0,
    averageAnalysisTime: 0,
  });

  const [rcaInsights, setRcaInsights] = useState<RCAInsight[]>([]);
  const [defectPatterns, setDefectPatterns] = useState<DefectPattern[]>([]);
  const [manufacturingFeedback, setManufacturingFeedback] = useState<ManufacturingFeedback[]>([]);

  // Load existing RCA data
  // Use static require to load local JSON
  const manufacturingDefects = require('../data/manufacturingDefects.json') as any[];

  useEffect(() => {
    const loadRCAData = async () => {
      try {
        const rawInsights = (manufacturingDefects as any[]) || [];
        
        // Convert date strings and ensure proper types
        const convertedInsights: RCAInsight[] = rawInsights.map(insight => ({
          ...insight,
          identificationDate: new Date(insight.identificationDate),
          occurrences: insight.occurrences.map((occurrence: any) => ({
            ...occurrence,
            date: new Date(occurrence.date),
          })),
        }));
        
        setRcaInsights(convertedInsights);
      } catch (error) {
        console.error('Failed to load RCA data:', error);
      }
    };
    loadRCAData();
  }, []);

  // Analyze maintenance patterns for RCA insights
  const analyzeMaintenancePatterns = useCallback(async (
    maintenanceRecords: MaintenanceRecord[],
    vehicles: Vehicle[]
  ): Promise<ApiResponse<DefectPattern[]>> => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    const startTime = Date.now();

    try {
      // Group maintenance records by component and issue
      const componentIssues = new Map<string, MaintenanceRecord[]>();
      
      maintenanceRecords.forEach(record => {
        record.componentsServiced.forEach(component => {
          if (!componentIssues.has(component)) {
            componentIssues.set(component, []);
          }
          componentIssues.get(component)!.push(record);
        });
      });

      const patterns: DefectPattern[] = [];

      // Analyze each component for patterns
      for (const [component, records] of componentIssues.entries()) {
        if (records.length < FEEDBACK_AGENT_CONFIG.minPatternOccurrences) {
          continue; // Skip if not enough occurrences
        }

        // Calculate frequency and severity
        const frequency = records.length;
        const totalCost = records.reduce((sum, record) => sum + record.cost, 0);
        const avgCost = totalCost / records.length;
        
        // Severity based on cost and frequency
        const severity = Math.min(10, (avgCost / 100) + (frequency / 10));

        // Extract common failure modes
        const failureModes = records.map(r => r.notes.toLowerCase());
        const commonCauses = extractCommonCauses(failureModes);

        // Determine trend (simplified)
        const recentRecords = records.filter(r => 
          new Date(r.serviceDate).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000
        );
        const olderRecords = records.filter(r => 
          new Date(r.serviceDate).getTime() <= Date.now() - 30 * 24 * 60 * 60 * 1000
        );

        let trending: 'up' | 'down' | 'stable' = 'stable';
        if (recentRecords.length > olderRecords.length * 1.5) {
          trending = 'up';
        } else if (recentRecords.length < olderRecords.length * 0.5) {
          trending = 'down';
        }

        patterns.push({
          pattern: `${component}_failure_pattern`,
          frequency,
          severity,
          affectedComponents: [component],
          commonCauses,
          trending,
        });
      }

      // Sort patterns by severity and frequency
      patterns.sort((a, b) => {
        const scoreA = a.severity * a.frequency;
        const scoreB = b.severity * b.frequency;
        return scoreB - scoreA;
      });

      setDefectPatterns(patterns);

      const analysisTime = Date.now() - startTime;
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        totalPatternsDetected: prev.totalPatternsDetected + patterns.length,
        averageAnalysisTime: (prev.averageAnalysisTime + analysisTime) / 2,
      }));

      return {
        success: true,
        data: patterns,
        timestamp: new Date(),
      };

    } catch (error) {
      setState(prev => ({ ...prev, isAnalyzing: false }));
      
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Pattern analysis failed',
        timestamp: new Date(),
      };
    }
  }, []);

  // Extract common causes from maintenance notes
  const extractCommonCauses = (notes: string[]): string[] => {
    const commonTerms = [
      'wear', 'leak', 'failure', 'damage', 'corrosion', 'contamination',
      'overheating', 'vibration', 'noise', 'malfunction', 'defective'
    ];

    const termFrequency = new Map<string, number>();
    
    notes.forEach(note => {
      commonTerms.forEach(term => {
        if (note.includes(term)) {
          termFrequency.set(term, (termFrequency.get(term) || 0) + 1);
        }
      });
    });

    // Return terms that appear in at least 30% of notes
    const threshold = Math.ceil(notes.length * 0.3);
    return Array.from(termFrequency.entries())
      .filter(([term, count]) => count >= threshold)
      .sort((a, b) => b[1] - a[1])
      .map(([term]) => term);
  };

  // Generate RCA insight from defect pattern
  const generateRCAInsight = useCallback(async (
    pattern: DefectPattern,
    affectedVehicles: Vehicle[]
  ): Promise<ApiResponse<RCAInsight>> => {
    try {
      // Determine root cause category based on pattern
      let rootCauseCategory = 'MANUFACTURING';
      let rootCause = '';

      if (pattern.commonCauses.includes('wear')) {
        rootCauseCategory = 'USAGE';
        rootCause = 'Premature component wear due to operating conditions or usage patterns';
      } else if (pattern.commonCauses.includes('leak')) {
        rootCauseCategory = 'DESIGN';
        rootCause = 'Inadequate seal design or material selection';
      } else if (pattern.commonCauses.includes('failure')) {
        rootCauseCategory = 'MANUFACTURING';
        rootCause = 'Manufacturing process defect or quality control gap';
      } else {
        rootCause = 'Component degradation due to manufacturing variability';
      }

      // Create manufacturing impact assessment
      const manufacturingImpact: ManufacturingImpact = {
        component: pattern.affectedComponents[0] || 'Unknown Component',
        supplier: 'Component Supplier Inc.', // Would be determined from actual data
        productionLine: 'Production Line 1',
        batchNumbers: generateBatchNumbers(affectedVehicles.length),
        estimatedAffectedUnits: affectedVehicles.length,
        qualityMetric: {
          defectRate: pattern.frequency / 1000, // Normalize to rate
          customerComplaints: Math.floor(pattern.frequency * 0.6),
          warrantyReturns: Math.floor(pattern.frequency * 0.4),
          fieldFailures: Math.floor(pattern.frequency * 0.2),
        },
      };

      // Generate appropriate CAPA
      const capaType = determineCAPAType(pattern, rootCauseCategory);
      const correctiveAction: CorrectiveAction = {
        id: `capa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        description: generateCAPADescription(capaType, pattern),
        type: capaType,
        priority: Math.ceil(pattern.severity),
        assignedTo: getAssignmentFromCategory(rootCauseCategory),
        dueDate: calculateCAPADueDate(capaType, pattern.severity),
        status: 'identified',
        effectiveness: 0,
        implementationCost: estimateCAPACost(capaType, pattern.frequency),
      };

      const rcaInsight: RCAInsight = {
        id: `rca_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        defectPattern: pattern.pattern,
        rootCause,
        manufacturingImpact,
        correctiveAction,
        affectedVehicles: affectedVehicles.map(v => v.id),
        severity: pattern.severity,
        frequency: pattern.frequency,
        costImpact: pattern.frequency * 500, // Estimated cost per incident
        timeline: new Date(),
        status: RCAStatus.IDENTIFIED,
      };

      setRcaInsights(prev => [...prev, rcaInsight]);
      
      setState(prev => ({
        ...prev,
        rcaInsightsGenerated: prev.rcaInsightsGenerated + 1,
        capaActionsCreated: prev.capaActionsCreated + 1,
      }));

      return {
        success: true,
        data: rcaInsight,
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: {} as RCAInsight,
        error: error instanceof Error ? error.message : 'RCA generation failed',
        timestamp: new Date(),
      };
    }
  }, []);

  // Generate batch numbers for affected units
  const generateBatchNumbers = (count: number): string[] => {
    const batches = Math.ceil(count / 1000); // Assume 1000 units per batch
    return Array.from({ length: batches }, (_, i) => 
      `BATCH_${new Date().getFullYear()}_${String(i + 1).padStart(3, '0')}`
    );
  };

  // Determine appropriate CAPA type based on pattern and root cause
  const determineCAPAType = (pattern: DefectPattern, rootCause: string): CAPAType => {
    if (pattern.severity > 8) {
      return CAPAType.IMMEDIATE;
    }
    
    if (rootCause === 'DESIGN') {
      return CAPAType.DESIGN_CHANGE;
    } else if (rootCause === 'MANUFACTURING') {
      return CAPAType.PROCESS_IMPROVEMENT;
    } else if (pattern.trending === 'up') {
      return CAPAType.CORRECTIVE;
    } else {
      return CAPAType.PREVENTIVE;
    }
  };

  // Generate CAPA description
  const generateCAPADescription = (capaType: CAPAType, pattern: DefectPattern): string => {
    const component = pattern.affectedComponents[0] || 'component';
    
    switch (capaType) {
      case CAPAType.IMMEDIATE:
        return `Immediate containment action for ${component} issues - isolate affected inventory and notify customers`;
      case CAPAType.CORRECTIVE:
        return `Corrective action to address ${component} failures - investigate and fix root cause`;
      case CAPAType.PREVENTIVE:
        return `Preventive measures to avoid future ${component} issues - enhance quality controls`;
      case CAPAType.DESIGN_CHANGE:
        return `Design modification for ${component} to eliminate failure mode`;
      case CAPAType.PROCESS_IMPROVEMENT:
        return `Manufacturing process improvement for ${component} production`;
      default:
        return `Action required for ${component} quality improvement`;
    }
  };

  // Get assignment based on root cause category
  const getAssignmentFromCategory = (category: string): string => {
    const assignments = {
      DESIGN: 'Design Engineering Team',
      MANUFACTURING: 'Manufacturing Quality Team',
      SUPPLIER: 'Supplier Quality Team',
      USAGE: 'Customer Experience Team',
      MAINTENANCE: 'Service Engineering Team',
    };
    
    return assignments[category as keyof typeof assignments] || 'Quality Engineering Team';
  };

  // Calculate CAPA due date
  const calculateCAPADueDate = (capaType: CAPAType, severity: number): Date => {
    const currentDate = new Date();
    let daysToAdd = 30; // Default 30 days

    switch (capaType) {
      case CAPAType.IMMEDIATE:
        daysToAdd = Math.max(1, 7 - severity); // 1-7 days based on severity
        break;
      case CAPAType.CORRECTIVE:
        daysToAdd = 14 + (10 - severity) * 2; // 14-32 days
        break;
      case CAPAType.PREVENTIVE:
        daysToAdd = 60 + (10 - severity) * 5; // 60-110 days
        break;
      case CAPAType.DESIGN_CHANGE:
        daysToAdd = 120 + (10 - severity) * 10; // 120-220 days
        break;
      case CAPAType.PROCESS_IMPROVEMENT:
        daysToAdd = 45 + (10 - severity) * 3; // 45-75 days
        break;
    }

    currentDate.setDate(currentDate.getDate() + daysToAdd);
    return currentDate;
  };

  // Estimate CAPA implementation cost
  const estimateCAPACost = (capaType: CAPAType, frequency: number): number => {
    const baseCosts = {
      [CAPAType.IMMEDIATE]: 10000,
      [CAPAType.CORRECTIVE]: 50000,
      [CAPAType.PREVENTIVE]: 25000,
      [CAPAType.DESIGN_CHANGE]: 200000,
      [CAPAType.PROCESS_IMPROVEMENT]: 75000,
    };

    const baseCost = baseCosts[capaType] || 30000;
    const frequencyMultiplier = 1 + (frequency / 100); // Scale with frequency
    
    return Math.round(baseCost * frequencyMultiplier);
  };

  // Generate manufacturing feedback report
  const generateManufacturingFeedback = useCallback(async (
    rcaInsights: RCAInsight[]
  ): Promise<ApiResponse<ManufacturingFeedback[]>> => {
    try {
      const feedback: ManufacturingFeedback[] = [];

      rcaInsights.forEach(insight => {
        const manufacturingFeedbackItem: ManufacturingFeedback = {
          supplier: insight.manufacturingImpact.supplier,
          component: insight.manufacturingImpact.component,
          defectType: insight.defectPattern,
          recommendation: insight.correctiveAction.description,
          priority: insight.correctiveAction.priority,
          estimatedImpact: insight.costImpact,
        };

        feedback.push(manufacturingFeedbackItem);
      });

      // Sort by priority and impact
      feedback.sort((a, b) => {
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        return b.estimatedImpact - a.estimatedImpact;
      });

      setManufacturingFeedback(feedback);

      return {
        success: true,
        data: feedback,
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Feedback generation failed',
        timestamp: new Date(),
      };
    }
  }, []);

  // Get feedback performance metrics
  const getPerformanceMetrics = useCallback(() => {
    const activeInsights = rcaInsights.filter(
      insight => insight.status !== RCAStatus.COMPLETED && insight.status !== RCAStatus.VERIFIED
    ).length;

    const completedInsights = rcaInsights.filter(
      insight => insight.status === RCAStatus.COMPLETED || insight.status === RCAStatus.VERIFIED
    ).length;

    return {
      totalPatterns: state.totalPatternsDetected,
      rcaGenerated: state.rcaInsightsGenerated,
      capaCreated: state.capaActionsCreated,
      averageAnalysisTime: state.averageAnalysisTime,
      activeInsights,
      completedInsights,
      isActive: !state.isAnalyzing,
    };
  }, [state, rcaInsights]);

  return {
    // State
    isAnalyzing: state.isAnalyzing,
    rcaInsights,
    defectPatterns,
    manufacturingFeedback,
    performanceMetrics: getPerformanceMetrics(),

    // Core functions
    analyzeMaintenancePatterns,
    generateRCAInsight,
    generateManufacturingFeedback,

    // Utility functions
    getPerformanceMetrics,
  };
};