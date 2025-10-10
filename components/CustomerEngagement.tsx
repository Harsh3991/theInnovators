import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useEngagementAgent } from '../hooks/useEngagementAgent';
import { useVehicleData } from '../hooks/useVehicleData';
import { CustomerProfile, CustomerCommunication, ServiceAppointment, Vehicle } from '../types';

interface CustomerEngagementProps {
  customerId?: string;
  onEngagementUpdate?: (customerId: string, engagement: any) => void;
}

export const CustomerEngagement: React.FC<CustomerEngagementProps> = ({
  customerId,
  onEngagementUpdate
}) => {
  const { 
    customerProfiles,
    activeCommunications,
    communicationPlans,
    sendCommunication,
    generateMessageContent,
    isSending
  } = useEngagementAgent();

  const { vehicles } = useVehicleData();

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [notifications] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'customers' | 'communications' | 'notifications'>('customers');

  // Create helper functions
  const sendNotification = async (customerId: string, notification: any) => {
    // Mock implementation
    console.log('Sending notification to', customerId, notification);
  };

  const scheduleReminder = async (customerId: string, reminder: any) => {
    // Mock implementation  
    console.log('Scheduling reminder for', customerId, reminder);
  };

  const getVehiclesByCustomer = (customerId: string) => {
    return vehicles.filter((vehicle: Vehicle) => vehicle.customerId === customerId);
  };

  useEffect(() => {
    if (customerId && customerProfiles.length > 0) {
      const customer = customerProfiles.find((c: CustomerProfile) => c.id === customerId);
      if (customer) {
        setSelectedCustomer(customer);
      }
    }
  }, [customerId, customerProfiles]);

  const handleSendCommunication = async () => {
    if (!selectedCustomer || !messageText.trim()) {
      Alert.alert('Error', 'Please select a customer and enter a message');
      return;
    }

    try {
      await sendNotification(selectedCustomer.id, {
        type: 'service_update',
        title: 'Service Communication',
        message: messageText,
        priority: 'medium',
        timestamp: new Date().toISOString(),
        read: false
      });

      setMessageText('');
      setShowCommunicationModal(false);
      Alert.alert('Success', 'Message sent successfully');
      
      if (onEngagementUpdate) {
        onEngagementUpdate(selectedCustomer.id, { type: 'communication_sent' });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const handleScheduleReminder = async (type: 'maintenance' | 'inspection' | 'followup', daysFromNow: number) => {
    if (!selectedCustomer) {
      Alert.alert('Error', 'Please select a customer');
      return;
    }

    try {
      const reminderDate = new Date();
      reminderDate.setDate(reminderDate.getDate() + daysFromNow);

      await scheduleReminder(selectedCustomer.id, {
        type,
        scheduledDate: reminderDate.toISOString(),
        message: `Reminder: ${type} scheduled for your vehicle`,
        priority: 'medium'
      });

      Alert.alert('Success', `${type} reminder scheduled for ${reminderDate.toLocaleDateString()}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule reminder');
    }
  };

  const renderCustomerCard = (customer: CustomerProfile) => {
    const customerVehicles = getVehiclesByCustomer(customer.id);
    const recentCommunications = activeCommunications.filter((c: CustomerCommunication) => c.customerId === customer.id).slice(0, 3);

    return (
      <TouchableOpacity
        key={customer.id}
        style={[styles.customerCard, selectedCustomer?.id === customer.id && styles.selectedCustomer]}
        onPress={() => setSelectedCustomer(customer)}
      >
        <View style={styles.customerHeader}>
          <Text style={styles.customerName}>{customer.name}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{customer.loyaltyLevel}</Text>
          </View>
        </View>
        
        <Text style={styles.customerInfo}>📧 {customer.email}</Text>
        <Text style={styles.customerInfo}>📱 {customer.phone}</Text>
        
        <View style={styles.vehicleInfo}>
          <Text style={styles.sectionTitle}>Vehicles ({customerVehicles.length})</Text>
          {customerVehicles.slice(0, 2).map(vehicle => (
            <Text key={vehicle.id} style={styles.vehicleText}>
              {vehicle.year} {vehicle.make} {vehicle.model}
            </Text>
          ))}
        </View>

        <View style={styles.communicationSummary}>
          <Text style={styles.sectionTitle}>Recent Communications</Text>
          {recentCommunications.length > 0 ? (
            recentCommunications.map(comm => (
              <Text key={comm.id} style={styles.communicationItem}>
                {new Date(comm.timestamp).toLocaleDateString()}: {comm.messageType}
              </Text>
            ))
          ) : (
            <Text style={styles.noCommunications}>No recent communications</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderCommunicationHistory = () => {
    if (!selectedCustomer) {
      return (
        <View style={styles.placeholderContainer}>
          <Text style={styles.placeholderText}>Select a customer to view communication history</Text>
        </View>
      );
    }

    const customerCommunications = activeCommunications.filter((c: CustomerCommunication) => c.customerId === selectedCustomer.id);

    return (
      <ScrollView style={styles.communicationList}>
        <View style={styles.communicationHeader}>
          <Text style={styles.communicationTitle}>
            Communications with {selectedCustomer.name}
          </Text>
          <TouchableOpacity
            style={styles.newMessageButton}
            onPress={() => setShowCommunicationModal(true)}
          >
            <Text style={styles.buttonText}>New Message</Text>
          </TouchableOpacity>
        </View>

        {customerCommunications.map(comm => (
          <View key={comm.id} style={styles.communicationItem}>
            <View style={styles.communicationItemHeader}>
              <Text style={styles.communicationType}>{comm.messageType.replace('_', ' ').toUpperCase()}</Text>
              <Text style={styles.communicationDate}>
                {new Date(comm.timestamp).toLocaleDateString()}
              </Text>
            </View>
            <Text style={styles.communicationMessage}>{comm.content}</Text>
            <Text style={styles.communicationStatus}>
              Status: {comm.status} • Channel: {comm.channel}
            </Text>
          </View>
        ))}

        {customerCommunications.length === 0 && (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderText}>No communication history found</Text>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderNotificationCenter = () => {
    const customerNotifications = notifications.filter(n => 
      selectedCustomer ? n.customerId === selectedCustomer.id : true
    );

    return (
      <ScrollView style={styles.notificationList}>
        <View style={styles.notificationHeader}>
          <Text style={styles.notificationTitle}>Notification Center</Text>
          <TouchableOpacity
            style={styles.newNotificationButton}
            onPress={() => setShowNotificationModal(true)}
          >
            <Text style={styles.buttonText}>Send Notification</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.reminderActions}>
          <Text style={styles.sectionTitle}>Quick Reminders</Text>
          <View style={styles.reminderButtonContainer}>
            <TouchableOpacity
              style={styles.reminderButton}
              onPress={() => handleScheduleReminder('maintenance', 7)}
            >
              <Text style={styles.reminderButtonText}>7-Day Maintenance</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reminderButton}
              onPress={() => handleScheduleReminder('inspection', 14)}
            >
              <Text style={styles.reminderButtonText}>2-Week Inspection</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reminderButton}
              onPress={() => handleScheduleReminder('followup', 30)}
            >
              <Text style={styles.reminderButtonText}>Monthly Follow-up</Text>
            </TouchableOpacity>
          </View>
        </View>

        {customerNotifications.map(notification => (
          <View key={notification.id} style={styles.notificationItem}>
            <View style={styles.notificationItemHeader}>
              <Text style={styles.notificationType}>{notification.type}</Text>
              <Text style={styles.notificationDate}>
                {new Date(notification.timestamp).toLocaleDateString()}
              </Text>
            </View>
            <Text style={styles.notificationTitle}>{notification.title}</Text>
            <Text style={styles.notificationMessage}>{notification.message}</Text>
            <View style={styles.notificationFooter}>
              <Text style={styles.notificationPriority}>
                Priority: {notification.priority}
              </Text>
              <Text style={styles.notificationStatus}>
                {notification.read ? '✓ Read' : '● Unread'}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  if (isSending) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading customer engagement data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Customer Engagement Hub</Text>
        <Text style={styles.subtitle}>
          AI-Powered Customer Communication & Service Management
        </Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'customers' && styles.activeTab]}
          onPress={() => setActiveTab('customers')}
        >
          <Text style={[styles.tabText, activeTab === 'customers' && styles.activeTabText]}>
            Customers ({customerProfiles.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'communications' && styles.activeTab]}
          onPress={() => setActiveTab('communications')}
        >
          <Text style={[styles.tabText, activeTab === 'communications' && styles.activeTabText]}>
            Communications
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'notifications' && styles.activeTab]}
          onPress={() => setActiveTab('notifications')}
        >
          <Text style={[styles.tabText, activeTab === 'notifications' && styles.activeTabText]}>
            Notifications
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'customers' && (
          <ScrollView style={styles.customerList}>
            {customerProfiles.map(renderCustomerCard)}
          </ScrollView>
        )}
        
        {activeTab === 'communications' && renderCommunicationHistory()}
        
        {activeTab === 'notifications' && renderNotificationCenter()}
      </View>

      {/* Communication Modal */}
      <Modal
        visible={showCommunicationModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCommunicationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Send Message</Text>
            {selectedCustomer && (
              <Text style={styles.modalSubtitle}>To: {selectedCustomer.name}</Text>
            )}
            
            <TextInput
              style={styles.messageInput}
              placeholder="Enter your message..."
              multiline
              numberOfLines={4}
              value={messageText}
              onChangeText={setMessageText}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCommunicationModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendCommunication}
              >
                <Text style={styles.sendButtonText}>Send Message</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notification Modal */}
      <Modal
        visible={showNotificationModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNotificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Send Notification</Text>
            
            <Text style={styles.inputLabel}>Select Template:</Text>
            <TouchableOpacity style={styles.templateButton}>
              <Text style={styles.templateButtonText}>Service Reminder</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.templateButton}>
              <Text style={styles.templateButtonText}>Maintenance Alert</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.templateButton}>
              <Text style={styles.templateButtonText}>Appointment Confirmation</Text>
            </TouchableOpacity>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowNotificationModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => setShowNotificationModal(false)}
              >
                <Text style={styles.sendButtonText}>Send</Text>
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
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#1976D2',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#1976D2',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  customerList: {
    flex: 1,
    padding: 16,
  },
  customerCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCustomer: {
    borderWidth: 2,
    borderColor: '#1976D2',
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  customerInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  vehicleInfo: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  vehicleText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  communicationSummary: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f0f8ff',
    borderRadius: 4,
  },
  communicationItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  noCommunications: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  communicationList: {
    flex: 1,
    padding: 16,
  },
  communicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  communicationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  newMessageButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  communicationItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  communicationType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1976D2',
  },
  communicationDate: {
    fontSize: 12,
    color: '#666',
  },
  communicationMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  communicationStatus: {
    fontSize: 12,
    color: '#999',
  },
  notificationList: {
    flex: 1,
    padding: 16,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  newNotificationButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  reminderActions: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  reminderButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  reminderButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 0.3,
  },
  reminderButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  notificationItem: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  notificationItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  notificationType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF9800',
  },
  notificationDate: {
    fontSize: 12,
    color: '#666',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationPriority: {
    fontSize: 12,
    color: '#666',
  },
  notificationStatus: {
    fontSize: 12,
    color: '#4CAF50',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  templateButton: {
    backgroundColor: '#f0f8ff',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1976D2',
  },
  templateButtonText: {
    color: '#1976D2',
    fontSize: 14,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  sendButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 0.45,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});