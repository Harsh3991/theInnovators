// Scheduling Agent hook - Service appointment scheduling and optimization
import { useCallback, useEffect, useState } from 'react';
import { SCHEDULING_AGENT_CONFIG } from '../constants/agentTypes';
import { CAPACITY_PARAMETERS, TIME_SLOT_CONFIG } from '../constants/serviceCenter';
import {
    ApiResponse,
    AppointmentStatus,
    MaintenancePrediction,
    ServiceAppointment,
    ServiceCenter,
    UrgencyLevel,
    Vehicle,
} from '../types';

interface SchedulingState {
  isScheduling: boolean;
  totalAppointmentsScheduled: number;
  optimizationScore: number;
  averageSchedulingTime: number;
  conflictsResolved: number;
}

interface SchedulingOptions {
  preferredDate?: Date;
  maxDistance?: number;
  urgencyLevel: UrgencyLevel;
  estimatedDuration: number;
  requiredServices: string[];
}

interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  bayType: string;
}

export const useSchedulingAgent = () => {
  const [state, setState] = useState<SchedulingState>({
    isScheduling: false,
    totalAppointmentsScheduled: 0,
    optimizationScore: 85,
    averageSchedulingTime: 0,
    conflictsResolved: 0,
  });

  const [serviceCenterData, setServiceCenterData] = useState<ServiceCenter[]>([]);
  const [activeAppointments, setActiveAppointments] = useState<ServiceAppointment[]>([]);

  // Load service center data (in real app, this would come from API)
  // Use static require to load local JSON
  const serviceCenters = require('../data/serviceCenters.json') as any[];

  useEffect(() => {
    const loadServiceCenters = async () => {
      try {
        const rawServiceCenters = (serviceCenters as any[]) || [];
        
        // Convert and ensure proper types
        const convertedServiceCenters: ServiceCenter[] = rawServiceCenters.map(center => ({
          ...center,
          operatingHours: {
            open: center.operatingHours.open,
            close: center.operatingHours.close,
          },
          capacity: {
            daily: center.capacity.daily,
            technicians: center.capacity.technicians,
            bayCount: center.capacity.bayCount,
          },
        }));
        
        setServiceCenterData(convertedServiceCenters);
      } catch (error) {
        console.error('Failed to load service centers:', error);
      }
    };
    loadServiceCenters();
  }, []);

  // Calculate service center capacity and availability
  const calculateAvailability = useCallback((
    serviceCenter: ServiceCenter,
    date: Date,
    duration: number
  ): { available: boolean; nextAvailable?: Date } => {
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() as keyof typeof serviceCenter.operatingHours;
    const operatingHours = serviceCenter.operatingHours[dayOfWeek];

    if (!operatingHours.isOpen) {
      return { available: false };
    }

    // Check if requested time is within operating hours
    const requestedHour = date.getHours();
    const openHour = parseInt(operatingHours.open.split(':')[0]);
    const closeHour = parseInt(operatingHours.close.split(':')[0]);

    if (requestedHour < openHour || requestedHour >= closeHour) {
      return { available: false };
    }

    // Check capacity utilization
    const utilizationThreshold = CAPACITY_PARAMETERS.UTILIZATION_TARGETS.maximum;
    if (serviceCenter.currentLoad >= utilizationThreshold) {
      return { available: false };
    }

    // Check if sufficient bays are available
    const requiredBays = Math.ceil(duration / 60); // Assuming 1 bay per hour
    if (serviceCenter.capacity.availableBays < requiredBays) {
      return { available: false };
    }

    return { available: true };
  }, []);

  // Find optimal service centers based on criteria
  const findOptimalServiceCenters = useCallback((
    vehicleLocation: { latitude: number; longitude: number },
    options: SchedulingOptions
  ): ServiceCenter[] => {
    const maxDistance = options.maxDistance || 50; // 50 miles default

    // Calculate distance to each service center
    const centersWithDistance = serviceCenterData.map(center => ({
      ...center,
      distance: calculateDistance(vehicleLocation, center.location),
    })).filter(center => center.distance <= maxDistance);

    // Score each center based on multiple factors
    const scoredCenters = centersWithDistance.map(center => {
      let score = 0;

      // Distance factor (closer is better)
      const distanceScore = Math.max(0, 100 - (center.distance / maxDistance) * 100);
      score += distanceScore * SCHEDULING_AGENT_CONFIG.optimizationFactors.distance;

      // Availability factor
      const availability = calculateAvailability(
        center,
        options.preferredDate || new Date(),
        options.estimatedDuration
      );
      const availabilityScore = availability.available ? 100 : 0;
      score += availabilityScore * SCHEDULING_AGENT_CONFIG.optimizationFactors.availability;

      // Expertise factor
      const hasRequiredExpertise = options.requiredServices.every(service =>
        center.services.includes(service as any) || center.expertise.includes(service)
      );
      const expertiseScore = hasRequiredExpertise ? 100 : 50;
      score += expertiseScore * SCHEDULING_AGENT_CONFIG.optimizationFactors.expertise;

      // Cost factor (higher rating = lower relative cost)
      const costScore = (center.rating / 5.0) * 100;
      score += costScore * SCHEDULING_AGENT_CONFIG.optimizationFactors.cost;

      return {
        ...center,
        score: Math.round(score),
      };
    });

    // Sort by score and return top candidates
    return scoredCenters
      .sort((a, b) => b.score - a.score)
      .slice(0, 5); // Return top 5 candidates
  }, [serviceCenterData, calculateAvailability]);

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (
    point1: { latitude: number; longitude: number },
    point2: { latitude: number; longitude: number }
  ): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = (point2.latitude - point1.latitude) * Math.PI / 180;
    const dLon = (point2.longitude - point1.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1.latitude * Math.PI / 180) * Math.cos(point2.latitude * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Generate available time slots for a service center
  const generateTimeSlots = useCallback((
    serviceCenter: ServiceCenter,
    date: Date,
    duration: number
  ): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() as keyof typeof serviceCenter.operatingHours;
    const operatingHours = serviceCenter.operatingHours[dayOfWeek];

    if (!operatingHours.isOpen) {
      return slots;
    }

    const [openHour, openMinute] = operatingHours.open.split(':').map(Number);
    const [closeHour, closeMinute] = operatingHours.close.split(':').map(Number);

    const startTime = new Date(date);
    startTime.setHours(openHour, openMinute, 0, 0);

    const endTime = new Date(date);
    endTime.setHours(closeHour, closeMinute, 0, 0);

    const slotInterval = TIME_SLOT_CONFIG.SLOT_INTERVALS.standard; // 30 minutes
    let currentTime = new Date(startTime);

    while (currentTime.getTime() + duration * 60 * 1000 <= endTime.getTime()) {
      const slotEnd = new Date(currentTime.getTime() + duration * 60 * 1000);
      
      // Check if this slot conflicts with break periods
      const isBreakTime = isTimeInBreakPeriod(currentTime, slotEnd);
      
      slots.push({
        start: new Date(currentTime),
        end: slotEnd,
        available: !isBreakTime && serviceCenter.capacity.availableBays > 0,
        bayType: 'general',
      });

      currentTime.setTime(currentTime.getTime() + slotInterval * 60 * 1000);
    }

    return slots;
  }, []);

  // Check if time slot conflicts with break periods
  const isTimeInBreakPeriod = (start: Date, end: Date): boolean => {
    const breaks = TIME_SLOT_CONFIG.BREAK_PERIODS;
    
    for (const breakPeriod of Object.values(breaks)) {
      const [breakStartHour, breakStartMinute] = breakPeriod.start.split(':').map(Number);
      const [breakEndHour, breakEndMinute] = breakPeriod.end.split(':').map(Number);
      
      const breakStart = new Date(start);
      breakStart.setHours(breakStartHour, breakStartMinute, 0, 0);
      
      const breakEnd = new Date(start);
      breakEnd.setHours(breakEndHour, breakEndMinute, 0, 0);
      
      // Check if appointment overlaps with break
      if (start < breakEnd && end > breakStart) {
        return true;
      }
    }
    
    return false;
  };

  // Schedule an appointment with optimization
  const scheduleAppointment = useCallback(async (
    vehicle: Vehicle,
    predictions: MaintenancePrediction[],
    options: SchedulingOptions
  ): Promise<ApiResponse<ServiceAppointment>> => {
    setState(prev => ({ ...prev, isScheduling: true }));
    const startTime = Date.now();

    try {
      // Find optimal service centers
      const optimalCenters = findOptimalServiceCenters(vehicle.currentLocation, options);
      
      if (optimalCenters.length === 0) {
        throw new Error('No available service centers found within specified criteria');
      }

      // Select the best service center
      const selectedCenter = optimalCenters[0];

      // Find available time slot
      const preferredDate = options.preferredDate || getRecommendedDate(predictions);
      const timeSlots = generateTimeSlots(selectedCenter, preferredDate, options.estimatedDuration);
      const availableSlot = timeSlots.find(slot => slot.available);

      if (!availableSlot) {
        // Try next few days
        for (let i = 1; i <= 7; i++) {
          const nextDate = new Date(preferredDate);
          nextDate.setDate(nextDate.getDate() + i);
          const nextSlots = generateTimeSlots(selectedCenter, nextDate, options.estimatedDuration);
          const nextAvailableSlot = nextSlots.find(slot => slot.available);
          
          if (nextAvailableSlot) {
            break;
          }
        }
      }

      if (!availableSlot) {
        throw new Error('No available time slots found within the next week');
      }

      // Create appointment
      const appointment: ServiceAppointment = {
        id: `apt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        vehicleId: vehicle.id,
        customerId: vehicle.customerId,
        serviceCenter: selectedCenter,
        scheduledDate: availableSlot.start,
        estimatedDuration: options.estimatedDuration,
        predictedIssues: predictions,
        status: AppointmentStatus.SCHEDULED,
        priority: getPriorityFromUrgency(options.urgencyLevel),
        serviceAdvisor: 'Auto-Assigned',
        confirmationSent: false,
        remindersSent: 0,
      };

      // Update state
      setActiveAppointments(prev => [...prev, appointment]);
      
      const schedulingTime = Date.now() - startTime;
      setState(prev => ({
        ...prev,
        isScheduling: false,
        totalAppointmentsScheduled: prev.totalAppointmentsScheduled + 1,
        averageSchedulingTime: (prev.averageSchedulingTime * prev.totalAppointmentsScheduled + schedulingTime) / (prev.totalAppointmentsScheduled + 1),
      }));

      return {
        success: true,
        data: appointment,
        timestamp: new Date(),
      };

    } catch (error) {
      setState(prev => ({ ...prev, isScheduling: false }));
      
      return {
        success: false,
        data: {} as ServiceAppointment,
        error: error instanceof Error ? error.message : 'Scheduling failed',
        timestamp: new Date(),
      };
    }
  }, [findOptimalServiceCenters, generateTimeSlots]);

  // Get recommended appointment date based on predictions
  const getRecommendedDate = (predictions: MaintenancePrediction[]): Date => {
    if (predictions.length === 0) {
      // Default to 2 weeks from now
      const date = new Date();
      date.setDate(date.getDate() + 14);
      return date;
    }

    // Find the earliest critical prediction
    const criticalPredictions = predictions
      .filter(p => p.urgency === UrgencyLevel.IMMEDIATE || p.urgency === UrgencyLevel.URGENT)
      .sort((a, b) => a.predictedDate.getTime() - b.predictedDate.getTime());

    if (criticalPredictions.length > 0) {
      // Schedule before the earliest critical issue
      const targetDate = new Date(criticalPredictions[0].predictedDate);
      targetDate.setDate(targetDate.getDate() - 3); // 3 days buffer
      return targetDate;
    }

    // For non-critical issues, find average predicted date
    const avgTime = predictions.reduce((sum, p) => sum + p.predictedDate.getTime(), 0) / predictions.length;
    return new Date(avgTime);
  };

  // Convert urgency level to priority number
  const getPriorityFromUrgency = (urgency: UrgencyLevel): number => {
    switch (urgency) {
      case UrgencyLevel.IMMEDIATE: return 10;
      case UrgencyLevel.URGENT: return 8;
      case UrgencyLevel.MODERATE: return 5;
      case UrgencyLevel.LOW: return 2;
      default: return 5;
    }
  };

  // Optimize existing appointments
  const optimizeSchedule = useCallback(async (): Promise<ApiResponse<{
    optimizedCount: number;
    improvementScore: number;
  }>> => {
    try {
      let optimizedCount = 0;
      let totalImprovement = 0;

      // Simulate schedule optimization
      const appointmentsToOptimize = activeAppointments.filter(
        apt => apt.status === AppointmentStatus.SCHEDULED
      );

      for (const appointment of appointmentsToOptimize) {
        // Simulate finding better time slot or service center
        const improvementPossible = Math.random() > 0.7; // 30% chance of improvement
        
        if (improvementPossible) {
          optimizedCount++;
          totalImprovement += Math.random() * 20; // Up to 20% improvement
        }
      }

      const avgImprovement = appointmentsToOptimize.length > 0 
        ? totalImprovement / appointmentsToOptimize.length 
        : 0;

      setState(prev => ({
        ...prev,
        optimizationScore: Math.min(100, prev.optimizationScore + avgImprovement),
      }));

      return {
        success: true,
        data: {
          optimizedCount,
          improvementScore: avgImprovement,
        },
        timestamp: new Date(),
      };

    } catch (error) {
      return {
        success: false,
        data: { optimizedCount: 0, improvementScore: 0 },
        error: error instanceof Error ? error.message : 'Optimization failed',
        timestamp: new Date(),
      };
    }
  }, [activeAppointments]);

  // Get scheduling performance metrics
  const getPerformanceMetrics = useCallback(() => {
    return {
      totalScheduled: state.totalAppointmentsScheduled,
      optimizationScore: state.optimizationScore,
      averageSchedulingTime: state.averageSchedulingTime,
      conflictsResolved: state.conflictsResolved,
      isActive: !state.isScheduling,
    };
  }, [state]);

  return {
    // State
    isScheduling: state.isScheduling,
    activeAppointments,
    serviceCenterData,
    performanceMetrics: getPerformanceMetrics(),

    // Core functions
    scheduleAppointment,
    optimizeSchedule,
    findOptimalServiceCenters,
    generateTimeSlots,

    // Utility functions
    calculateDistance,
    getRecommendedDate,
    getPerformanceMetrics,
  };
};