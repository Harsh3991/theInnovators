// Service Scheduler - Advanced appointment scheduling with calendar integration and optimization
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useEngagementAgent } from '../hooks/useEngagementAgent';
import { useSchedulingAgent } from '../hooks/useSchedulingAgent';
import { useVehicleData } from '../hooks/useVehicleData';
import {
  MaintenancePrediction,
  ServiceAppointment,
  ServiceCenter,
  ServiceType,
  UrgencyLevel,
  Vehicle
} from '../types';

const { width } = Dimensions.get('window');

interface CalendarDayProps {
  date: Date;
  appointments: ServiceAppointment[];
  isSelected: boolean;
  isToday: boolean;
  onPress: () => void;
}

const CalendarDay: React.FC<CalendarDayProps> = ({
  date,
  appointments,
  isSelected,
  isToday,
  onPress,
}) => {
  const dayNumber = date.getDate();
  const appointmentCount = appointments.length;

  return (
    <TouchableOpacity
      style={[
        styles.calendarDay,
        isToday && styles.todayDay,
        isSelected && styles.selectedDay,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.dayNumber,
          isToday && styles.todayText,
          isSelected && styles.selectedText,
        ]}
      >
        {dayNumber}
      </Text>
      {appointmentCount > 0 && (
        <View style={styles.appointmentIndicator}>
          <Text style={styles.appointmentCount}>{appointmentCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

interface AppointmentCardProps {
  appointment: ServiceAppointment;
  onEdit: () => void;
  onCancel: () => void;
  onReschedule: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  onEdit,
  onCancel,
  onReschedule,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#4CAF50';
      case 'confirmed': return '#2196F3';
      case 'in-progress': return '#FF9800';
      case 'completed': return '#9C27B0';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 4) return '#F44336';
    if (priority >= 3) return '#FF9800';
    if (priority >= 2) return '#FFC107';
    return '#4CAF50';
  };

  return (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentHeader}>
        <View style={styles.appointmentInfo}>
          <Text style={styles.vehicleId}>Vehicle {appointment.vehicleId}</Text>
          <Text style={styles.appointmentTime}>
            {appointment.scheduledDate.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <View style={styles.appointmentBadges}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
            <Text style={styles.badgeText}>{appointment.status.toUpperCase()}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(appointment.priority) }]}>
            <Text style={styles.badgeText}>P{appointment.priority}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.serviceCenterName}>{appointment.serviceCenter.name}</Text>
      <Text style={styles.appointmentDuration}>
        Duration: {appointment.estimatedDuration} minutes
      </Text>

      <View style={styles.predictedIssues}>
        <Text style={styles.issuesTitle}>Predicted Issues:</Text>
        {appointment.predictedIssues.slice(0, 2).map((issue, index) => (
          <Text key={index} style={styles.issueText}>
            • {issue.component} - {issue.severity}
          </Text>
        ))}
      </View>

      <View style={styles.appointmentActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rescheduleButton} onPress={onReschedule}>
          <Text style={styles.rescheduleButtonText}>Reschedule</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

interface ServiceCenterCardProps {
  serviceCenter: ServiceCenter;
  distance: number;
  availability: number;
  onSelect: () => void;
  isSelected: boolean;
}

const ServiceCenterCard: React.FC<ServiceCenterCardProps> = ({
  serviceCenter,
  distance,
  availability,
  onSelect,
  isSelected,
}) => {
  const getAvailabilityColor = (availability: number) => {
    if (availability >= 80) return '#4CAF50';
    if (availability >= 60) return '#FF9800';
    return '#F44336';
  };

  return (
    <TouchableOpacity
      style={[styles.serviceCenterCard, isSelected && styles.selectedServiceCenter]}
      onPress={onSelect}
    >
      <View style={styles.serviceCenterHeader}>
        <Text style={styles.serviceCenterName}>{serviceCenter.name}</Text>
        <View style={[styles.availabilityBadge, { backgroundColor: getAvailabilityColor(availability) }]}>
          <Text style={styles.availabilityText}>{availability}% Available</Text>
        </View>
      </View>

      <Text style={styles.serviceCenterAddress}>{serviceCenter.location.address || 'Address not available'}</Text>
      <Text style={styles.distanceText}>{distance.toFixed(1)} miles away</Text>

      <View style={styles.serviceCenterCapabilities}>
        <Text style={styles.capabilitiesTitle}>Services:</Text>
        <Text style={styles.capabilitiesText}>
          {serviceCenter.services.slice(0, 3).join(', ')}
        </Text>
      </View>

      <View style={styles.serviceCenterRating}>
        <Text style={styles.ratingText}>⭐ {serviceCenter.rating.toFixed(1)}</Text>
        <Text style={styles.bayCountText}>{serviceCenter.capacity.totalBays} bays</Text>
      </View>
    </TouchableOpacity>
  );
};

export const ServiceScheduler: React.FC = () => {
  const {
    isScheduling,
    activeAppointments,
    serviceCenterData,
    scheduleAppointment,
    getPerformanceMetrics,
  } = useSchedulingAgent();

  const { vehicles } = useVehicleData();
  
  const {
    isSending: engagementActive,
    sendCommunication,
  } = useEngagementAgent();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedServiceCenter, setSelectedServiceCenter] = useState<ServiceCenter | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAppointmentDetails, setNewAppointmentDetails] = useState({
    serviceType: ServiceType.ROUTINE,
    urgency: UrgencyLevel.LOW,
    description: '',
    estimatedDuration: 120,
  });

  // Generate calendar days for current month
  const calendarDays = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }

    // Add actual days of the month
    for (let date = new Date(firstDay); date <= lastDay; date.setDate(date.getDate() + 1)) {
      days.push(new Date(date));
    }
    
    return days;
  }, [selectedDate]);

  // Filter appointments for selected date
  const selectedDateAppointments = useMemo(() => {
    return activeAppointments.filter(apt => {
      const aptDate = new Date(apt.scheduledDate);
      return (
        aptDate.toDateString() === selectedDate.toDateString()
      );
    });
  }, [activeAppointments, selectedDate]);

  // Calculate service center availability
  const getServiceCenterAvailability = (center: ServiceCenter) => {
    const totalBays = center.capacity.totalBays;
    const occupiedBays = activeAppointments.filter(apt => 
      apt.serviceCenter.id === center.id &&
      new Date(apt.scheduledDate).toDateString() === selectedDate.toDateString()
    ).length;
    return Math.round(((totalBays - occupiedBays) / totalBays) * 100);
  };

  const handleScheduleAppointment = async () => {
    if (!selectedVehicle || !selectedServiceCenter) {
      Alert.alert('Error', 'Please select a vehicle and service center');
      return;
    }

    try {
      const mockPredictions: MaintenancePrediction[] = [{
        id: 'pred_1',
        vehicleId: selectedVehicle.id,
        component: newAppointmentDetails.description || 'Routine maintenance',
        severity: 'medium' as any,
        recommendedAction: newAppointmentDetails.description,
        predictedDate: selectedDate,
        confidence: 0.7,
        serviceType: newAppointmentDetails.serviceType,
        description: newAppointmentDetails.description,
        riskFactors: [],
      }];

      const schedulingOptions = {
        preferredDate: selectedDate,
        estimatedDuration: newAppointmentDetails.estimatedDuration,
        urgencyLevel: newAppointmentDetails.urgency,
        requiredServices: [newAppointmentDetails.description],
      };

      await scheduleAppointment(selectedVehicle, mockPredictions, schedulingOptions);

      // Send confirmation notification
      if (!engagementActive) {
        await sendCommunication(
          selectedVehicle.customerId,
          selectedVehicle.id,
          'appointment_confirmation' as any,
          `Your maintenance appointment for ${selectedVehicle.id} has been scheduled for ${selectedDate.toLocaleDateString()}`,
          'sms' as any
        );
      }

      Alert.alert('Success', 'Appointment scheduled successfully!');
      setModalVisible(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule appointment');
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              // In a real implementation, this would call a cancel function
              console.log(`Cancelling appointment ${appointmentId}`);
              Alert.alert('Success', 'Appointment cancelled successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel appointment');
            }
          },
        },
      ]
    );
  };

  const handleRescheduleAppointment = async (appointmentId: string) => {
    // For now, show an alert - in real app would open reschedule modal
    Alert.alert(
      'Reschedule Appointment',
      'Reschedule functionality would open a date/time picker',
      [{ text: 'OK' }]
    );
  };

  const performanceMetrics = getPerformanceMetrics();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Service Scheduler</Text>
        <Text style={styles.subtitle}>
          {activeAppointments.length} active appointments • {performanceMetrics.optimizationScore.toFixed(1)}% efficiency
        </Text>
      </View>

      {/* Performance Metrics */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{performanceMetrics.totalScheduled}</Text>
          <Text style={styles.metricLabel}>Total Scheduled</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{performanceMetrics.conflictsResolved}</Text>
          <Text style={styles.metricLabel}>Conflicts Resolved</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{performanceMetrics.averageSchedulingTime.toFixed(0)}min</Text>
          <Text style={styles.metricLabel}>Avg. Time</Text>
        </View>
      </View>

      {/* Calendar View */}
      <View style={styles.calendarSection}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity
            onPress={() => setSelectedDate(new Date(selectedDate.setMonth(selectedDate.getMonth() - 1)))}
          >
            <Text style={styles.navigationButton}>←</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>
            {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <TouchableOpacity
            onPress={() => setSelectedDate(new Date(selectedDate.setMonth(selectedDate.getMonth() + 1)))}
          >
            <Text style={styles.navigationButton}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Weekday Headers */}
        <View style={styles.weekdayHeaders}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <Text key={day} style={styles.weekdayHeader}>{day}</Text>
          ))}
        </View>

        <View style={styles.calendarContainer}>
          {Array.from({ length: Math.ceil(calendarDays.length / 7) }).map((_, weekIndex) => (
            <View key={weekIndex} style={styles.calendarWeek}>
              {calendarDays.slice(weekIndex * 7, (weekIndex + 1) * 7).map((day, dayIndex) => {
                const index = weekIndex * 7 + dayIndex;
                if (day === null) {
                  return <View key={`empty-${index}`} style={styles.emptyCalendarDay} />;
                }
                return (
                  <CalendarDay
                    key={day.toISOString()}
                    date={day}
                    appointments={activeAppointments.filter(apt => 
                      new Date(apt.scheduledDate).toDateString() === day.toDateString()
                    )}
                    isSelected={day.toDateString() === selectedDate.toDateString()}
                    isToday={day.toDateString() === new Date().toDateString()}
                    onPress={() => setSelectedDate(new Date(day))}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Selected Date Appointments */}
      <View style={styles.appointmentsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Appointments for {selectedDate.toLocaleDateString()}
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addButtonText}>+ New</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.appointmentsList}>
          {selectedDateAppointments.length === 0 ? (
            <Text style={styles.noAppointmentsText}>No appointments scheduled</Text>
          ) : (
            selectedDateAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onEdit={() => Alert.alert('Edit', 'Edit appointment functionality')}
                onCancel={() => handleCancelAppointment(appointment.id)}
                onReschedule={() => handleRescheduleAppointment(appointment.id)}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* New Appointment Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Schedule New Appointment</Text>

            {/* Vehicle Selection */}
            <Text style={styles.fieldLabel}>Select Vehicle:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleSelector}>
              {vehicles.map((vehicle) => (
                <TouchableOpacity
                  key={vehicle.id}
                  style={[
                    styles.vehicleOption,
                    selectedVehicle?.id === vehicle.id && styles.selectedVehicleOption,
                  ]}
                  onPress={() => setSelectedVehicle(vehicle)}
                >
                  <Text style={styles.vehicleOptionText}>{vehicle.id}</Text>
                  <Text style={styles.vehicleOptionSubtext}>{vehicle.make} {vehicle.model}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Service Centers */}
            <Text style={styles.fieldLabel}>Select Service Center:</Text>
            <ScrollView style={styles.serviceCenterSelector}>
              {serviceCenterData.map((center) => (
                <ServiceCenterCard
                  key={center.id}
                  serviceCenter={center}
                  distance={Math.random() * 20 + 2} // Mock distance
                  availability={getServiceCenterAvailability(center)}
                  onSelect={() => setSelectedServiceCenter(center)}
                  isSelected={selectedServiceCenter?.id === center.id}
                />
              ))}
            </ScrollView>

            {/* Appointment Details */}
            <Text style={styles.fieldLabel}>Service Description:</Text>
            <TextInput
              style={styles.textInput}
              value={newAppointmentDetails.description}
              onChangeText={(text) => setNewAppointmentDetails(prev => ({ ...prev, description: text }))}
              placeholder="Describe the service needed..."
              multiline
            />

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalScheduleButton}
                onPress={handleScheduleAppointment}
              >
                <Text style={styles.modalScheduleText}>Schedule</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1976D2',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: 'white',
  },
  metricCard: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  calendarSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navigationButton: {
    fontSize: 24,
    color: '#1976D2',
    fontWeight: 'bold',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  weekdayHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekdayHeader: {
    width: 40,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  calendarContainer: {
    width: '100%',
  },
  calendarWeek: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  calendarDay: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  emptyCalendarDay: {
    width: 40,
    height: 40,
  },
  selectedDay: {
    backgroundColor: '#1976D2',
    borderColor: '#1976D2',
  },
  todayDay: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    backgroundColor: '#f1f8e9',
  },
  dayNumber: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },
  todayText: {
    color: '#2e7d32',
    fontWeight: 'bold',
  },
  appointmentIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#F44336',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appointmentCount: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  appointmentsSection: {
    flex: 1,
    margin: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  appointmentsList: {
    flex: 1,
  },
  noAppointmentsText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 40,
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appointmentInfo: {},
  vehicleId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  appointmentTime: {
    fontSize: 14,
    color: '#666',
  },
  appointmentBadges: {
    flexDirection: 'row',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  serviceCenterName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  appointmentDuration: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  predictedIssues: {
    marginBottom: 12,
  },
  issuesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  issueText: {
    fontSize: 11,
    color: '#666',
  },
  appointmentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    flex: 0.25,
  },
  actionButtonText: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
  },
  rescheduleButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    flex: 0.35,
  },
  rescheduleButtonText: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    flex: 0.25,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
  },
  serviceCenterCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedServiceCenter: {
    borderColor: '#1976D2',
    backgroundColor: '#e3f2fd',
  },
  serviceCenterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availabilityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  serviceCenterAddress: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  distanceText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  serviceCenterCapabilities: {
    marginBottom: 8,
  },
  capabilitiesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  capabilitiesText: {
    fontSize: 11,
    color: '#666',
  },
  serviceCenterRating: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
  },
  bayCountText: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: width * 0.9,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  vehicleSelector: {
    maxHeight: 80,
  },
  vehicleOption: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  selectedVehicleOption: {
    backgroundColor: '#1976D2',
  },
  vehicleOptionText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  vehicleOptionSubtext: {
    fontSize: 10,
    color: '#666',
  },
  serviceCenterSelector: {
    maxHeight: 150,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 40,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalCancelButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.4,
  },
  modalCancelText: {
    color: '#666',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalScheduleButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.55,
  },
  modalScheduleText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});