// Engagement Agent hook - Customer communication and engagement
import { useCallback, useEffect, useState } from 'react';
import { ENGAGEMENT_AGENT_CONFIG } from '../constants/agentTypes';
import {
    ApiResponse,
    CommunicationChannel,
    CommunicationStatus,
    CommunicationType,
    CustomerCommunication,
    CustomerProfile,
    MaintenancePrediction,
    ServiceAppointment,
    Vehicle,
} from '../types';

interface EngagementState {
  isSending: boolean;
  totalMessagesSent: number;
  responseRate: number;
  averageResponseTime: number;
  customerSatisfactionScore: number;
}

interface CommunicationPlan {
  customerId: string;
  messages: PlannedMessage[];
  priority: number;
  scheduledDate: Date;
}

interface PlannedMessage {
  type: CommunicationType;
  channel: CommunicationChannel;
  content: string;
  scheduledTime: Date;
  priority: number;
}

export const useEngagementAgent = () => {
  const [state, setState] = useState<EngagementState>({
    isSending: false,
    totalMessagesSent: 0,
    responseRate: 0.85,
    averageResponseTime: 4.2, // hours
    customerSatisfactionScore: 4.6,
  });

  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);
  const [activeCommunications, setActiveCommunications] = useState<CustomerCommunication[]>([]);
  const [communicationPlans, setCommunicationPlans] = useState<CommunicationPlan[]>([]);

  // Load customer profiles (in real app, this would come from API)
  // Use static require to load local JSON
  const customerProfilesData = require('../data/customerProfiles.json') as any[];

  useEffect(() => {
    const loadCustomerProfiles = async () => {
      try {
        const rawCustomers = (customerProfilesData as any[]) || [];
        
        // Convert date strings and ensure proper types
        const convertedCustomers: CustomerProfile[] = rawCustomers.map(customer => ({
          ...customer,
          vehicles: customer.vehicles.map((vehicle: any) => ({
            ...vehicle,
            registrationDate: new Date(vehicle.registrationDate),
          })),
          communicationHistory: customer.communicationHistory?.map((comm: any) => ({
            ...comm,
            timestamp: new Date(comm.timestamp),
          })) || [],
        }));
        
        setCustomerProfiles(convertedCustomers);
      } catch (error) {
        console.error('Failed to load customer profiles:', error);
      }
    };
    loadCustomerProfiles();
  }, []);

  // Generate personalized message content
  const generateMessageContent = useCallback((
    type: CommunicationType,
    customer: CustomerProfile,
    vehicle?: Vehicle,
    predictions?: MaintenancePrediction[],
    appointment?: ServiceAppointment
  ): string => {
    const customerName = customer.name.split(' ')[0]; // First name

    switch (type) {
      case CommunicationType.MAINTENANCE_REMINDER:
        return `Hi ${customerName}, your ${vehicle?.make} ${vehicle?.model} is due for maintenance in the next 30 days. Would you like to schedule an appointment?`;

      case CommunicationType.URGENT_ALERT:
        if (predictions && predictions.length > 0) {
          const criticalIssue = predictions[0];
          return `URGENT: ${customerName}, our diagnostic system detected a ${criticalIssue.component} issue with your ${vehicle?.make} ${vehicle?.model}. Please contact us immediately to schedule service.`;
        }
        return `URGENT: ${customerName}, your vehicle requires immediate attention. Please contact us as soon as possible.`;

      case CommunicationType.APPOINTMENT_CONFIRMATION:
        if (appointment) {
          const date = appointment.scheduledDate.toLocaleDateString();
          const time = appointment.scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          return `Hi ${customerName}, your service appointment for ${vehicle?.make} ${vehicle?.model} is confirmed for ${date} at ${time}. Service Center: ${appointment.serviceCenter.name}`;
        }
        return `Hi ${customerName}, your service appointment has been confirmed.`;

      case CommunicationType.SERVICE_COMPLETE:
        return `Hi ${customerName}, the service for your ${vehicle?.make} ${vehicle?.model} has been completed. You can pick up your vehicle at your convenience. Thank you for choosing our service!`;

      case CommunicationType.FOLLOW_UP:
        return `Hi ${customerName}, how was your recent service experience with us? We'd love to hear your feedback to help us serve you better.`;

      case CommunicationType.RECALL_NOTICE:
        return `Important Notice: ${customerName}, your ${vehicle?.make} ${vehicle?.model} may be affected by a manufacturer recall. Please contact us to schedule a complimentary inspection and any necessary repairs.`;

      case CommunicationType.PROMOTIONAL:
        return `Hi ${customerName}, take advantage of our seasonal maintenance special! Save 15% on oil changes and tire rotations for your ${vehicle?.make} ${vehicle?.model}.`;

      default:
        return `Hi ${customerName}, we have an important update regarding your vehicle.`;
    }
  }, []);

  // Send individual communication
  const sendCommunication = useCallback(async (
    customerId: string,
    vehicleId: string,
    type: CommunicationType,
    content?: string,
    channel?: CommunicationChannel,
    priority: number = 5
  ): Promise<ApiResponse<CustomerCommunication>> => {
    setState(prev => ({ ...prev, isSending: true }));

    try {
      const customer = customerProfiles.find(c => c.id === customerId);
      if (!customer) {
        throw new Error('Customer not found');
      }

      // Use customer's preferred channel if not specified
      const selectedChannel = channel || customer.preferences.preferredChannel;

      // Generate content if not provided
      let messageContent = content;
      if (!messageContent) {
        messageContent = generateMessageContent(type, customer);
      }

      const communication: CustomerCommunication = {
        id: `comm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        customerId,
        vehicleId,
        messageType: type,
        content: messageContent,
        channel: selectedChannel,
        status: CommunicationStatus.SENT,
        timestamp: new Date(),
        priority,
        responseRequired: [
          CommunicationType.URGENT_ALERT,
          CommunicationType.FOLLOW_UP,
          CommunicationType.RECALL_NOTICE
        ].includes(type),
        automatedResponse: true,
      };

      // Simulate sending delay based on channel
      const delay = getChannelDelay(selectedChannel);
      await new Promise(resolve => setTimeout(resolve, delay));

      // Simulate delivery status
      const deliverySuccess = Math.random() > 0.05; // 95% success rate
      if (deliverySuccess) {
        communication.status = CommunicationStatus.DELIVERED;
        
        // Simulate customer reading the message
        setTimeout(() => {
          setActiveCommunications(prev => 
            prev.map(comm => 
              comm.id === communication.id 
                ? { ...comm, status: CommunicationStatus.READ }
                : comm
            )
          );
        }, Math.random() * 3600000); // Within 1 hour
      } else {
        communication.status = CommunicationStatus.FAILED;
      }

      setActiveCommunications(prev => [...prev, communication]);

      setState(prev => ({
        ...prev,
        isSending: false,
        totalMessagesSent: prev.totalMessagesSent + 1,
      }));

      return {
        success: true,
        data: communication,
        timestamp: new Date(),
      };

    } catch (error) {
      setState(prev => ({ ...prev, isSending: false }));
      
      return {
        success: false,
        data: {} as CustomerCommunication,
        error: error instanceof Error ? error.message : 'Communication failed',
        timestamp: new Date(),
      };
    }
  }, [customerProfiles, generateMessageContent]);

  // Get channel-specific delivery delay
  const getChannelDelay = (channel: CommunicationChannel): number => {
    switch (channel) {
      case CommunicationChannel.SMS:
      case CommunicationChannel.PUSH_NOTIFICATION:
        return 100; // Near instant
      case CommunicationChannel.EMAIL:
        return 500; // 0.5 seconds
      case CommunicationChannel.IN_APP:
        return 200; // 0.2 seconds
      case CommunicationChannel.VOICE:
        return 2000; // 2 seconds (connection time)
      case CommunicationChannel.CHAT:
        return 300; // 0.3 seconds
      default:
        return 1000; // 1 second default
    }
  };

  // Create comprehensive communication plan for vehicle maintenance
  const createMaintenanceCommunicationPlan = useCallback((
    customer: CustomerProfile,
    vehicle: Vehicle,
    predictions: MaintenancePrediction[],
    appointment?: ServiceAppointment
  ): CommunicationPlan => {
    const messages: PlannedMessage[] = [];
    const currentDate = new Date();

    // Sort predictions by urgency and date
    const sortedPredictions = [...predictions].sort((a, b) => {
      const urgencyOrder = { immediate: 4, urgent: 3, moderate: 2, low: 1 };
      const aUrgency = urgencyOrder[a.urgency as keyof typeof urgencyOrder] || 0;
      const bUrgency = urgencyOrder[b.urgency as keyof typeof urgencyOrder] || 0;
      
      if (aUrgency !== bUrgency) {
        return bUrgency - aUrgency;
      }
      return a.predictedDate.getTime() - b.predictedDate.getTime();
    });

    // Critical/Urgent alerts
    const criticalPredictions = sortedPredictions.filter(
      p => p.urgency === 'immediate' || p.urgency === 'urgent'
    );

    if (criticalPredictions.length > 0) {
      messages.push({
        type: CommunicationType.URGENT_ALERT,
        channel: customer.preferences.preferredChannel,
        content: generateMessageContent(
          CommunicationType.URGENT_ALERT,
          customer,
          vehicle,
          criticalPredictions
        ),
        scheduledTime: new Date(currentDate.getTime() + 5 * 60 * 1000), // 5 minutes from now
        priority: 10,
      });
    }

    // Appointment confirmation
    if (appointment) {
      const reminderSchedule = ENGAGEMENT_AGENT_CONFIG.reminderSchedule;
      
      // Initial confirmation
      messages.push({
        type: CommunicationType.APPOINTMENT_CONFIRMATION,
        channel: customer.preferences.preferredChannel,
        content: generateMessageContent(
          CommunicationType.APPOINTMENT_CONFIRMATION,
          customer,
          vehicle,
          undefined,
          appointment
        ),
        scheduledTime: new Date(currentDate.getTime() + 10 * 60 * 1000), // 10 minutes from now
        priority: 8,
      });

      // Follow-up reminder (2 days before)
      const followupDate = new Date(appointment.scheduledDate);
      followupDate.setDate(followupDate.getDate() - reminderSchedule.followup);
      
      if (followupDate > currentDate) {
        messages.push({
          type: CommunicationType.MAINTENANCE_REMINDER,
          channel: customer.preferences.preferredChannel,
          content: `Reminder: Your service appointment is scheduled for ${appointment.scheduledDate.toLocaleDateString()} at ${appointment.scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
          scheduledTime: followupDate,
          priority: 6,
        });
      }

      // Final reminder (4 hours before)
      const finalReminderDate = new Date(appointment.scheduledDate);
      finalReminderDate.setHours(finalReminderDate.getHours() - reminderSchedule.final);
      
      if (finalReminderDate > currentDate) {
        messages.push({
          type: CommunicationType.MAINTENANCE_REMINDER,
          channel: CommunicationChannel.SMS, // Use SMS for urgent reminders
          content: `Final reminder: Your service appointment is today at ${appointment.scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Please arrive 15 minutes early.`,
          scheduledTime: finalReminderDate,
          priority: 7,
        });
      }
    }

    // Regular maintenance reminders for non-critical issues
    const regularPredictions = sortedPredictions.filter(
      p => p.urgency === 'moderate' || p.urgency === 'low'
    );

    if (regularPredictions.length > 0) {
      messages.push({
        type: CommunicationType.MAINTENANCE_REMINDER,
        channel: customer.preferences.preferredChannel,
        content: generateMessageContent(
          CommunicationType.MAINTENANCE_REMINDER,
          customer,
          vehicle,
          regularPredictions
        ),
        scheduledTime: new Date(currentDate.getTime() + 24 * 60 * 60 * 1000), // 1 day from now
        priority: 4,
      });
    }

    return {
      customerId: customer.id,
      messages,
      priority: Math.max(...messages.map(m => m.priority), 1),
      scheduledDate: currentDate,
    };
  }, [generateMessageContent]);

  // Execute communication plan
  const executeCommunicationPlan = useCallback(async (plan: CommunicationPlan): Promise<ApiResponse<{
    sentCount: number;
    failedCount: number;
  }>> => {
    try {
      let sentCount = 0;
      let failedCount = 0;

      for (const message of plan.messages) {
        // Check if it's time to send this message
        if (message.scheduledTime <= new Date()) {
          const result = await sendCommunication(
            plan.customerId,
            '', // Vehicle ID would be included in the plan
            message.type,
            message.content,
            message.channel,
            message.priority
          );

          if (result.success) {
            sentCount++;
          } else {
            failedCount++;
          }

          // Add small delay between messages
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }

      return {
        success: true,
        data: { sentCount, failedCount },
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: { sentCount: 0, failedCount: 0 },
        error: error instanceof Error ? error.message : 'Communication plan execution failed',
        timestamp: new Date(),
      };
    }
  }, [sendCommunication]);

  // Send proactive maintenance notifications
  const sendProactiveNotifications = useCallback(async (
    vehicles: Vehicle[]
  ): Promise<ApiResponse<{ notificationsSent: number }>> => {
    try {
      let notificationsSent = 0;

      for (const vehicle of vehicles) {
        const customer = customerProfiles.find(c => c.vehicles.includes(vehicle.id));
        if (!customer || !customer.preferences.serviceNotifications) {
          continue;
        }

        // Check if vehicle needs attention
        const needsAttention = 
          vehicle.healthScore < 80 || 
          vehicle.sensorData.abnormalReadings.length > 0 ||
          new Date(vehicle.nextServiceDue) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        if (needsAttention) {
          const result = await sendCommunication(
            customer.id,
            vehicle.id,
            CommunicationType.MAINTENANCE_REMINDER
          );

          if (result.success) {
            notificationsSent++;
          }
        }
      }

      return {
        success: true,
        data: { notificationsSent },
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: { notificationsSent: 0 },
        error: error instanceof Error ? error.message : 'Proactive notifications failed',
        timestamp: new Date(),
      };
    }
  }, [customerProfiles, sendCommunication]);

  // Get engagement performance metrics
  const getPerformanceMetrics = useCallback(() => {
    const pendingCommunications = activeCommunications.filter(
      c => c.status === CommunicationStatus.SENT || c.status === CommunicationStatus.DELIVERED
    ).length;

    const completedCommunications = activeCommunications.filter(
      c => c.status === CommunicationStatus.READ || c.status === CommunicationStatus.RESPONDED
    ).length;

    const failedCommunications = activeCommunications.filter(
      c => c.status === CommunicationStatus.FAILED
    ).length;

    return {
      totalSent: state.totalMessagesSent,
      responseRate: state.responseRate,
      averageResponseTime: state.averageResponseTime,
      customerSatisfaction: state.customerSatisfactionScore,
      pending: pendingCommunications,
      completed: completedCommunications,
      failed: failedCommunications,
      isActive: !state.isSending,
    };
  }, [state, activeCommunications]);

  return {
    // State
    isSending: state.isSending,
    activeCommunications,
    communicationPlans,
    customerProfiles,
    performanceMetrics: getPerformanceMetrics(),

    // Core functions
    sendCommunication,
    createMaintenanceCommunicationPlan,
    executeCommunicationPlan,
    sendProactiveNotifications,
    generateMessageContent,

    // Utility functions
    getPerformanceMetrics,
  };
};