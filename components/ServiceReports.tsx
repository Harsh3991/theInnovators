import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { ROLE_SETS } from '../utils/roleUtils';
import { Authorized } from './Authorized';

const { width } = Dimensions.get('window');

interface ServiceAppointmentReport {
  id: string;
  customerName: string;
  customerEmail: string;
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    vin: string;
    licensePlate: string;
  };
  serviceDetails: {
    type: string;
    description: string;
    estimatedDuration: number;
    cost: number;
  };
  scheduledDate: Date;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  serviceCenter: {
    name: string;
    location: string;
  };
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
}

export const ServiceReports: React.FC = () => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'customer' | 'status' | 'priority'>('date');

  // Mock data for service appointments
  const [serviceAppointments, setServiceAppointments] = useState<ServiceAppointmentReport[]>([
    {
      id: 'apt_001',
      customerName: 'John Smith',
      customerEmail: 'john.smith@email.com',
      vehicleInfo: {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: '1HGBH41JXMN109186',
        licensePlate: 'ABC-123',
      },
      serviceDetails: {
        type: 'Oil Change & Inspection',
        description: 'Regular oil change with 30-point inspection',
        estimatedDuration: 90,
        cost: 75.99,
      },
      scheduledDate: new Date('2024-10-15T10:00:00'),
      status: 'confirmed',
      serviceCenter: {
        name: 'Downtown Service Center',
        location: '123 Main St, City Center',
      },
      priority: 'low',
      createdAt: new Date('2024-10-10T14:30:00'),
    },
    {
      id: 'apt_002',
      customerName: 'Sarah Johnson',
      customerEmail: 'sarah.j@email.com',
      vehicleInfo: {
        make: 'Honda',
        model: 'Civic',
        year: 2019,
        vin: '2HGFC2F59KH542318',
        licensePlate: 'XYZ-789',
      },
      serviceDetails: {
        type: 'Brake Repair',
        description: 'Front brake pads replacement and brake fluid check',
        estimatedDuration: 180,
        cost: 245.50,
      },
      scheduledDate: new Date('2024-10-14T08:30:00'),
      status: 'scheduled',
      serviceCenter: {
        name: 'Westside Auto Care',
        location: '456 West Ave, Westside',
      },
      priority: 'high',
      createdAt: new Date('2024-10-09T11:15:00'),
    },
    {
      id: 'apt_003',
      customerName: 'Mike Chen',
      customerEmail: 'mike.chen@email.com',
      vehicleInfo: {
        make: 'BMW',
        model: 'X3',
        year: 2021,
        vin: '5UXWX9C54M9D12345',
        licensePlate: 'BMW-001',
      },
      serviceDetails: {
        type: 'Engine Diagnostic',
        description: 'Check engine light diagnostic and repair',
        estimatedDuration: 120,
        cost: 150.00,
      },
      scheduledDate: new Date('2024-10-16T14:00:00'),
      status: 'in-progress',
      serviceCenter: {
        name: 'Premium Auto Service',
        location: '789 Luxury Blvd, Uptown',
      },
      priority: 'urgent',
      createdAt: new Date('2024-10-08T09:45:00'),
    },
    {
      id: 'apt_004',
      customerName: 'Emily Davis',
      customerEmail: 'emily.davis@email.com',
      vehicleInfo: {
        make: 'Ford',
        model: 'F-150',
        year: 2018,
        vin: '1FTEW1E58JFC12345',
        licensePlate: 'TRUCK-1',
      },
      serviceDetails: {
        type: 'Tire Replacement',
        description: 'Replace all 4 tires and wheel alignment',
        estimatedDuration: 150,
        cost: 580.00,
      },
      scheduledDate: new Date('2024-10-17T13:00:00'),
      status: 'completed',
      serviceCenter: {
        name: 'Tire & Auto Center',
        location: '321 Service Rd, Industrial Park',
      },
      priority: 'medium',
      createdAt: new Date('2024-10-07T16:20:00'),
    },
    {
      id: 'apt_005',
      customerName: 'Robert Wilson',
      customerEmail: 'r.wilson@email.com',
      vehicleInfo: {
        make: 'Tesla',
        model: 'Model S',
        year: 2022,
        vin: '5YJ3E1EA8NF123456',
        licensePlate: 'TESLA-S',
      },
      serviceDetails: {
        type: 'Software Update',
        description: 'Tesla software update and system diagnostics',
        estimatedDuration: 60,
        cost: 0.00,
      },
      scheduledDate: new Date('2024-10-18T11:30:00'),
      status: 'scheduled',
      serviceCenter: {
        name: 'Tesla Service Center',
        location: '555 Electric Ave, Tech District',
      },
      priority: 'low',
      createdAt: new Date('2024-10-11T12:00:00'),
    },
  ]);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call to refresh data
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#2196F3';
      case 'confirmed': return '#4CAF50';
      case 'in-progress': return '#FF9800';
      case 'completed': return '#9C27B0';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#F44336';
      case 'high': return '#FF5722';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'alert-octagon';
      case 'high': return 'alert';
      case 'medium': return 'alert-circle';
      case 'low': return 'information';
      default: return 'help-circle';
    }
  };

  const filteredAndSortedAppointments = serviceAppointments
    .filter(apt => {
      if (selectedFilter === 'all') return true;
      return apt.status === selectedFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime();
        case 'customer':
          return a.customerName.localeCompare(b.customerName);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'priority':
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        default:
          return 0;
      }
    });

  const getStatusStats = () => {
    const stats = serviceAppointments.reduce((acc, apt) => {
      acc[apt.status] = (acc[apt.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return stats;
  };

  const handleAppointmentPress = (appointment: ServiceAppointmentReport) => {
    Alert.alert(
      'Service Appointment Details',
      `Customer: ${appointment.customerName}\nVehicle: ${appointment.vehicleInfo.year} ${appointment.vehicleInfo.make} ${appointment.vehicleInfo.model}\nService: ${appointment.serviceDetails.type}\nCost: $${appointment.serviceDetails.cost}\nStatus: ${appointment.status.toUpperCase()}`,
      [
        { text: 'Close', style: 'cancel' },
        { text: 'Edit', onPress: () => console.log('Edit appointment') },
      ]
    );
  };

  const stats = getStatusStats();

  return (
    <Authorized allowedRoles={ROLE_SETS.ADMIN_MANAGER}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Service Reports</Text>
          <Text style={styles.subtitle}>
            Scheduled automobile service appointments
          </Text>
        </View>

        {/* Statistics Cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{serviceAppointments.length}</Text>
            <Text style={styles.statLabel}>Total Appointments</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#2196F3' }]}>{stats.scheduled || 0}</Text>
            <Text style={styles.statLabel}>Scheduled</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#4CAF50' }]}>{stats.confirmed || 0}</Text>
            <Text style={styles.statLabel}>Confirmed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#FF9800' }]}>{stats['in-progress'] || 0}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#9C27B0' }]}>{stats.completed || 0}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </ScrollView>

        {/* Filter and Sort Controls */}
        <View style={styles.controlsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['all', 'scheduled', 'confirmed', 'in-progress', 'completed'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterButton,
                  selectedFilter === filter && styles.activeFilterButton,
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter && styles.activeFilterText,
                ]}>
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => {
              const sortOptions = ['date', 'customer', 'status', 'priority'];
              const currentIndex = sortOptions.indexOf(sortBy);
              const nextIndex = (currentIndex + 1) % sortOptions.length;
              setSortBy(sortOptions[nextIndex] as any);
            }}
          >
            <MaterialCommunityIcons name="sort" size={20} color="#666" />
            <Text style={styles.sortText}>Sort: {sortBy}</Text>
          </TouchableOpacity>
        </View>

        {/* Appointments List */}
        <ScrollView
          style={styles.appointmentsList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredAndSortedAppointments.map((appointment) => (
            <TouchableOpacity
              key={appointment.id}
              style={styles.appointmentCard}
              onPress={() => handleAppointmentPress(appointment)}
            >
              <View style={styles.appointmentHeader}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{appointment.customerName}</Text>
                  <Text style={styles.customerEmail}>{appointment.customerEmail}</Text>
                </View>
                <View style={styles.appointmentBadges}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(appointment.status) }
                  ]}>
                    <Text style={styles.badgeText}>{appointment.status.toUpperCase()}</Text>
                  </View>
                  <View style={styles.priorityContainer}>
                    <MaterialCommunityIcons
                      name={getPriorityIcon(appointment.priority) as any}
                      size={16}
                      color={getPriorityColor(appointment.priority)}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.vehicleInfo}>
                <MaterialCommunityIcons name="car" size={16} color="#666" />
                <Text style={styles.vehicleText}>
                  {appointment.vehicleInfo.year} {appointment.vehicleInfo.make} {appointment.vehicleInfo.model}
                </Text>
                <Text style={styles.licensePlate}>({appointment.vehicleInfo.licensePlate})</Text>
              </View>

              <View style={styles.serviceInfo}>
                <Text style={styles.serviceType}>{appointment.serviceDetails.type}</Text>
                <Text style={styles.serviceDescription}>{appointment.serviceDetails.description}</Text>
              </View>

              <View style={styles.appointmentDetails}>
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="calendar" size={16} color="#666" />
                  <Text style={styles.detailText}>
                    {appointment.scheduledDate.toLocaleDateString()} at {appointment.scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
                  <Text style={styles.detailText}>{appointment.serviceCenter.name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="currency-usd" size={16} color="#666" />
                  <Text style={styles.detailText}>${appointment.serviceDetails.cost.toFixed(2)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {filteredAndSortedAppointments.length === 0 && (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="calendar-remove" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No appointments found</Text>
              <Text style={styles.emptyStateSubtext}>
                {selectedFilter === 'all' 
                  ? 'No service appointments scheduled yet'
                  : `No ${selectedFilter} appointments found`
                }
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </Authorized>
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
  statsContainer: {
    paddingVertical: 16,
    paddingLeft: 16,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  controlsContainer: {
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterContainer: {
    flex: 1,
    marginRight: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: '#1976D2',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
  },
  activeFilterText: {
    color: 'white',
    fontWeight: '600',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  sortText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  appointmentsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  customerEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  appointmentBadges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  priorityContainer: {
    padding: 4,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  vehicleText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
  licensePlate: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  serviceInfo: {
    marginBottom: 12,
  },
  serviceType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  appointmentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
});