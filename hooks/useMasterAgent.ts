// Master Agent orchestration hook - coordinates all worker agents
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AgentStatus,
  AgentType,
  Vehicle,
  MaintenancePrediction,
  ServiceAppointment,
  UEBAEvent,
  RCAInsight,
  CustomerCommunication,
  ApiResponse,
} from '../types';
import { MASTER_AGENT_CONFIG, AGENT_STATES, PERFORMANCE_METRICS } from '../constants/agentTypes';

interface MasterAgentState {
  status: string;
  workerAgents: Record<string, AgentStatus>;
  systemHealth: number;
  totalTasksProcessed: number;
  activeAlerts: number;
  performance: {
    successRate: number;
    averageResponseTime: number;
    throughput: number;
  };
}

interface TaskQueue {
  id: string;
  type: string;
  priority: number;
  payload: any;
  assignedAgent?: AgentType;
  timestamp: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retryCount: number;
}

interface AgentMessage {
  id: string;
  fromAgent: AgentType;
  toAgent: AgentType;
  type: string;
  payload: any;
  timestamp: Date;
  priority: number;
}

export const useMasterAgent = () => {
  const [state, setState] = useState<MasterAgentState>({
    status: AGENT_STATES.INITIALIZING,
    workerAgents: {},
    systemHealth: 100,
    totalTasksProcessed: 0,
    activeAlerts: 0,
    performance: {
      successRate: 1.0,
      averageResponseTime: 0,
      throughput: 0,
    },
  });

  const [taskQueue, setTaskQueue] = useState<TaskQueue[]>([]);
  const [messageQueue, setMessageQueue] = useState<AgentMessage[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const heartbeatInterval = useRef<number | null>(null);
  const performanceInterval = useRef<number | null>(null);
  const taskProcessingInterval = useRef<number | null>(null);

  // Initialize Master Agent and register worker agents
  const initializeMasterAgent = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, status: AGENT_STATES.INITIALIZING }));

      // Initialize worker agents registry
      const workerAgents: Record<string, AgentStatus> = {
        [AgentType.DIAGNOSIS]: {
          id: 'diagnosis-agent-001',
          name: 'Vehicle Health Diagnosis Agent',
          type: AgentType.DIAGNOSIS,
          status: 'active',
          lastAction: 'System initialization',
          performance: {
            successRate: 1.0,
            responseTime: 0,
            tasksCompleted: 0,
            errorCount: 0,
            efficiency: 1.0,
          },
          uptime: 0,
        },
        [AgentType.SCHEDULING]: {
          id: 'scheduling-agent-001',
          name: 'Service Appointment Scheduling Agent',
          type: AgentType.SCHEDULING,
          status: 'active',
          lastAction: 'System initialization',
          performance: {
            successRate: 1.0,
            responseTime: 0,
            tasksCompleted: 0,
            errorCount: 0,
            efficiency: 1.0,
          },
          uptime: 0,
        },
        [AgentType.ENGAGEMENT]: {
          id: 'engagement-agent-001',
          name: 'Customer Engagement Agent',
          type: AgentType.ENGAGEMENT,
          status: 'active',
          lastAction: 'System initialization',
          performance: {
            successRate: 1.0,
            responseTime: 0,
            tasksCompleted: 0,
            errorCount: 0,
            efficiency: 1.0,
          },
          uptime: 0,
        },
        [AgentType.FEEDBACK]: {
          id: 'feedback-agent-001',
          name: 'RCA/CAPA Manufacturing Feedback Agent',
          type: AgentType.FEEDBACK,
          status: 'active',
          lastAction: 'System initialization',
          performance: {
            successRate: 1.0,
            responseTime: 0,
            tasksCompleted: 0,
            errorCount: 0,
            efficiency: 1.0,
          },
          uptime: 0,
        },
        [AgentType.UEBA]: {
          id: 'ueba-agent-001',
          name: 'Security Anomaly Detection Agent',
          type: AgentType.UEBA,
          status: 'active',
          lastAction: 'System initialization',
          performance: {
            successRate: 1.0,
            responseTime: 0,
            tasksCompleted: 0,
            errorCount: 0,
            efficiency: 1.0,
          },
          uptime: 0,
        },
      };

      setState(prev => ({
        ...prev,
        status: AGENT_STATES.ACTIVE,
        workerAgents,
        systemHealth: 100,
      }));

      setIsInitialized(true);
      setError(null);

      // Start monitoring intervals
      startHeartbeat();
      startPerformanceMonitoring();
      startTaskProcessing();

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize Master Agent');
      setState(prev => ({ ...prev, status: AGENT_STATES.ERROR }));
    }
  }, []);

  // Start heartbeat monitoring for all worker agents
  const startHeartbeat = useCallback(() => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
    }

    heartbeatInterval.current = setInterval(() => {
      setState(prev => {
        const updatedAgents = { ...prev.workerAgents };
        let systemHealth = 100;
        let healthyAgents = 0;

        Object.keys(updatedAgents).forEach(agentType => {
          const agent = updatedAgents[agentType];
          
          // Simulate agent health checks
          const isHealthy = Math.random() > 0.05; // 95% uptime simulation
          
          if (isHealthy) {
            agent.status = 'active';
            agent.uptime += MASTER_AGENT_CONFIG.heartbeatInterval / 1000;
            healthyAgents++;
          } else {
            agent.status = 'error';
            systemHealth -= 20;
          }
        });

        return {
          ...prev,
          workerAgents: updatedAgents,
          systemHealth: Math.max(0, systemHealth),
        };
      });
    }, MASTER_AGENT_CONFIG.heartbeatInterval);
  }, []);

  // Start performance monitoring
  const startPerformanceMonitoring = useCallback(() => {
    if (performanceInterval.current) {
      clearInterval(performanceInterval.current);
    }

    performanceInterval.current = setInterval(() => {
      setState(prev => {
        const totalTasks = Object.values(prev.workerAgents).reduce(
          (sum, agent) => sum + agent.performance.tasksCompleted,
          0
        );
        
        const totalErrors = Object.values(prev.workerAgents).reduce(
          (sum, agent) => sum + agent.performance.errorCount,
          0
        );
        
        const avgResponseTime = Object.values(prev.workerAgents).reduce(
          (sum, agent) => sum + agent.performance.responseTime,
          0
        ) / Object.keys(prev.workerAgents).length;

        const successRate = totalTasks > 0 ? (totalTasks - totalErrors) / totalTasks : 1.0;
        const throughput = totalTasks / (Date.now() / 1000 / 60); // tasks per minute

        return {
          ...prev,
          totalTasksProcessed: totalTasks,
          performance: {
            successRate,
            averageResponseTime: avgResponseTime,
            throughput,
          },
        };
      });
    }, PERFORMANCE_METRICS.healthCheck.interval);
  }, []);

  // Start task queue processing
  const startTaskProcessing = useCallback(() => {
    if (taskProcessingInterval.current) {
      clearInterval(taskProcessingInterval.current);
    }

    taskProcessingInterval.current = setInterval(() => {
      setTaskQueue(prev => {
        if (prev.length === 0) return prev;

        // Process highest priority tasks first
        const sortedTasks = [...prev].sort((a, b) => b.priority - a.priority);
        const taskToProcess = sortedTasks.find(task => task.status === 'pending');

        if (!taskToProcess) return prev;

        // Simulate task processing
        const updatedTasks = prev.map(task => {
          if (task.id === taskToProcess.id) {
            return {
              ...task,
              status: 'processing' as const,
            };
          }
          return task;
        });

        // Complete task after delay (simulated)
        setTimeout(() => {
          setTaskQueue(current => 
            current.map(task => {
              if (task.id === taskToProcess.id) {
                return {
                  ...task,
                  status: 'completed' as const,
                };
              }
              return task;
            })
          );
        }, 1000 + Math.random() * 2000); // 1-3 seconds processing time

        return updatedTasks;
      });
    }, 500); // Check every 500ms
  }, []);

  // Add task to queue with intelligent agent assignment
  const addTask = useCallback((task: Omit<TaskQueue, 'id' | 'timestamp' | 'status' | 'retryCount'>) => {
    const newTask: TaskQueue = {
      ...task,
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      status: 'pending',
      retryCount: 0,
    };

    // Auto-assign agent based on task type
    if (!newTask.assignedAgent) {
      switch (task.type) {
        case 'vehicle_diagnosis':
        case 'health_analysis':
          newTask.assignedAgent = AgentType.DIAGNOSIS;
          break;
        case 'schedule_appointment':
        case 'optimize_schedule':
          newTask.assignedAgent = AgentType.SCHEDULING;
          break;
        case 'customer_communication':
        case 'send_notification':
          newTask.assignedAgent = AgentType.ENGAGEMENT;
          break;
        case 'rca_analysis':
        case 'manufacturing_feedback':
          newTask.assignedAgent = AgentType.FEEDBACK;
          break;
        case 'security_analysis':
        case 'anomaly_detection':
          newTask.assignedAgent = AgentType.UEBA;
          break;
      }
    }

    setTaskQueue(prev => [...prev, newTask]);
    return newTask.id;
  }, []);

  // Send message between agents
  const sendAgentMessage = useCallback((message: Omit<AgentMessage, 'id' | 'timestamp'>) => {
    const newMessage: AgentMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    setMessageQueue(prev => [...prev, newMessage]);
    return newMessage.id;
  }, []);

  // Process vehicle for comprehensive analysis
  const processVehicle = useCallback(async (vehicle: Vehicle): Promise<ApiResponse<{
    healthAnalysis: any;
    maintenancePredictions: MaintenancePrediction[];
    schedulingRecommendations: ServiceAppointment[];
    communicationPlan: CustomerCommunication[];
    securityAlerts: UEBAEvent[];
  }>> => {
    try {
      // Add tasks for comprehensive vehicle processing
      const diagnosisTaskId = addTask({
        type: 'vehicle_diagnosis',
        priority: 8,
        payload: { vehicleId: vehicle.id, sensorData: vehicle.sensorData },
      });

      const schedulingTaskId = addTask({
        type: 'optimize_schedule',
        priority: 6,
        payload: { vehicleId: vehicle.id, healthScore: vehicle.healthScore },
      });

      const engagementTaskId = addTask({
        type: 'customer_communication',
        priority: 7,
        payload: { customerId: vehicle.customerId, vehicleId: vehicle.id },
      });

      const securityTaskId = addTask({
        type: 'security_analysis',
        priority: 5,
        payload: { entityId: vehicle.id, entityType: 'vehicle' },
      });

      // Simulate processing results
      const result = {
        healthAnalysis: {
          overallScore: vehicle.healthScore,
          criticalIssues: vehicle.sensorData.abnormalReadings.length,
          riskFactors: vehicle.sensorData.abnormalReadings,
        },
        maintenancePredictions: [],
        schedulingRecommendations: [],
        communicationPlan: [],
        securityAlerts: [],
      };

      setState(prev => ({
        ...prev,
        totalTasksProcessed: prev.totalTasksProcessed + 4,
      }));

      return {
        success: true,
        data: result,
        timestamp: new Date(),
      };
    } catch (err) {
      return {
        success: false,
        data: {} as any,
        error: err instanceof Error ? err.message : 'Vehicle processing failed',
        timestamp: new Date(),
      };
    }
  }, [addTask]);

  // Get system status and metrics
  const getSystemStatus = useCallback(() => {
    const activeAgents = Object.values(state.workerAgents).filter(
      agent => agent.status === 'active'
    ).length;
    
    const totalAgents = Object.keys(state.workerAgents).length;
    const agentAvailability = totalAgents > 0 ? activeAgents / totalAgents : 0;

    const pendingTasks = taskQueue.filter(task => task.status === 'pending').length;
    const processingTasks = taskQueue.filter(task => task.status === 'processing').length;
    const completedTasks = taskQueue.filter(task => task.status === 'completed').length;
    const failedTasks = taskQueue.filter(task => task.status === 'failed').length;

    return {
      systemHealth: state.systemHealth,
      agentAvailability,
      performance: state.performance,
      taskMetrics: {
        pending: pendingTasks,
        processing: processingTasks,
        completed: completedTasks,
        failed: failedTasks,
        total: taskQueue.length,
      },
      alerts: state.activeAlerts,
    };
  }, [state, taskQueue]);

  // Handle agent failures and recovery
  const handleAgentFailure = useCallback((agentType: AgentType, error: string) => {
    setState(prev => ({
      ...prev,
      workerAgents: {
        ...prev.workerAgents,
        [agentType]: {
          ...prev.workerAgents[agentType],
          status: 'error',
          lastAction: `Error: ${error}`,
          performance: {
            ...prev.workerAgents[agentType].performance,
            errorCount: prev.workerAgents[agentType].performance.errorCount + 1,
          },
        },
      },
      activeAlerts: prev.activeAlerts + 1,
    }));

    // Attempt recovery after delay
    setTimeout(() => {
      setState(current => ({
        ...current,
        workerAgents: {
          ...current.workerAgents,
          [agentType]: {
            ...current.workerAgents[agentType],
            status: 'active',
            lastAction: 'Recovery completed',
          },
        },
        activeAlerts: Math.max(0, current.activeAlerts - 1),
      }));
    }, MASTER_AGENT_CONFIG.failoverTimeout);
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
    }
    if (performanceInterval.current) {
      clearInterval(performanceInterval.current);
    }
    if (taskProcessingInterval.current) {
      clearInterval(taskProcessingInterval.current);
    }
  }, []);

  // Initialize on mount
  useEffect(() => {
    if (!isInitialized) {
      initializeMasterAgent();
    }

    return cleanup;
  }, [initializeMasterAgent, isInitialized, cleanup]);

  return {
    // State
    isInitialized,
    status: state.status,
    systemHealth: state.systemHealth,
    workerAgents: state.workerAgents,
    performance: state.performance,
    taskQueue,
    messageQueue,
    error,

    // Actions
    addTask,
    sendAgentMessage,
    processVehicle,
    getSystemStatus,
    handleAgentFailure,
    
    // System control
    initialize: initializeMasterAgent,
    cleanup,
  };
};