import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';

// Import our new styled components and animations
import { AnimatedButton, AnimatedScreen } from '../styles/animationsSimple';
import {
  Badge,
  BadgeText,
  BodyText,
  Caption,
  Card,
  Column,
  Row,
  SafeContainer,
  Spacer,
  Title,
} from '../styles/components';
import { theme } from '../styles/theme';

// Import components
import AdminDashboard from './AdminDashboard';

// Import existing hooks
import { useAuth } from '../hooks/useAuth';
import { useMasterAgent } from '../hooks/useMasterAgent';
import { AgentType, MaintenanceSeverity, UserRole } from '../types';

const { width } = Dimensions.get('window');

interface AgentCardProps {
  agentId: string;
  name: string;
  type: AgentType;
  status: 'active' | 'idle' | 'error' | 'maintenance';
  performance: number;
  tasksCompleted: number;
  onPress: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agentId,
  name,
  type,
  status,
  performance,
  tasksCompleted,
  onPress,
}) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'idle': return 'warning';
      case 'error': return 'error';
      default: return 'success';
    }
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return theme.colors.success;
    if (performance >= 75) return theme.colors.warning;
    return theme.colors.error;
  };

  const getAgentIcon = (type: AgentType) => {
    switch (type) {
      case AgentType.DIAGNOSIS: return 'medical-bag';
      case AgentType.SCHEDULING: return 'calendar-clock';
      case AgentType.ENGAGEMENT: return 'account-group';
      case AgentType.FEEDBACK: return 'comment-text';
      case AgentType.UEBA: return 'shield-check';
      case AgentType.MASTER: return 'robot';
      default: return 'robot';
    }
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={{ marginBottom: theme.spacing.md }}>
        <Row justify="space-between">
          <Row>
            <MaterialCommunityIcons 
              name={getAgentIcon(type)} 
              size={24} 
              color={theme.colors.primary} 
            />
            <Column style={{ marginLeft: theme.spacing.sm }}>
              <Title level={4}>{name}</Title>
              <Caption>{type}</Caption>
            </Column>
          </Row>
          <Badge variant={getStatusVariant(status)}>
            <BadgeText>{status.toUpperCase()}</BadgeText>
          </Badge>
        </Row>

        <Spacer size="sm" />

        <Row justify="space-between">
          <Column>
            <Caption>Performance</Caption>
            <BodyText style={{ color: getPerformanceColor(performance), fontWeight: '600' }}>
              {performance}%
            </BodyText>
          </Column>
          <Column>
            <Caption>Tasks Completed</Caption>
            <BodyText style={{ fontWeight: '600' }}>{tasksCompleted}</BodyText>
          </Column>
        </Row>
      </Card>
    </TouchableOpacity>
  );
};

interface MaintenanceHistoryCardProps {
  id: string;
  customerName: string;
  vehicleNumber: string;
  lastAppointment: Date;
  serviceType: string;
  status: 'completed' | 'pending' | 'scheduled';
  nextDue: Date;
  onPress: () => void;
}

const MaintenanceHistoryCard: React.FC<MaintenanceHistoryCardProps> = ({
  id,
  customerName,
  vehicleNumber,
  lastAppointment,
  serviceType,
  status,
  nextDue,
  onPress,
}) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'scheduled': return 'success';
      default: return 'success';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'check-circle';
      case 'pending': return 'clock-outline';
      case 'scheduled': return 'calendar-check';
      default: return 'wrench';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntilDue = (dueDate: Date) => {
    const today = new Date();
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff;
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={{ marginBottom: theme.spacing.md }}>
        <Row justify="space-between">
          <Row>
            <MaterialCommunityIcons 
              name={getStatusIcon(status)} 
              size={24} 
              color={theme.colors.primary} 
            />
            <Column style={{ marginLeft: theme.spacing.sm }}>
              <Title level={4}>{customerName}</Title>
              <Caption>{vehicleNumber}</Caption>
            </Column>
          </Row>
          <Badge variant={getStatusVariant(status)}>
            <BadgeText>{status.toUpperCase()}</BadgeText>
          </Badge>
        </Row>

        <Spacer size="sm" />

        <Row justify="space-between">
          <Column>
            <Caption>Last Service</Caption>
            <BodyText style={{ fontWeight: '600' }}>
              {serviceType}
            </BodyText>
            <Caption>{formatDate(lastAppointment)}</Caption>
          </Column>
          <Column>
            <Caption>Next Due</Caption>
            <BodyText style={{ 
              fontWeight: '600',
              color: getDaysUntilDue(nextDue) < 7 
                ? theme.colors.error 
                : getDaysUntilDue(nextDue) < 30 
                ? theme.colors.warning 
                : theme.colors.success 
            }}>
              {getDaysUntilDue(nextDue)} days
            </BodyText>
            <Caption>{formatDate(nextDue)}</Caption>
          </Column>
        </Row>
      </Card>
    </TouchableOpacity>
  );
};

interface SystemMetricProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color?: string;
}

const SystemMetric: React.FC<SystemMetricProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon,
  color = theme.colors.primary 
}) => (
  <Card style={{ flex: 1, margin: theme.spacing.xs }}>
    <Row>
      <MaterialCommunityIcons 
        name={icon as any} 
        size={24} 
        color={color} 
      />
      <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
        <Caption>{title}</Caption>
        <Title level={3} style={{ color }}>{value}</Title>
        {subtitle && <Caption>{subtitle}</Caption>}
      </Column>
    </Row>
  </Card>
);

interface AlertItemProps {
  severity: MaintenanceSeverity;
  message: string;
  timestamp: Date;
  onPress: () => void;
}

const AlertItem: React.FC<AlertItemProps> = ({ severity, message, timestamp, onPress }) => {
  const getSeverityVariant = (severity: MaintenanceSeverity) => {
    switch (severity) {
      case MaintenanceSeverity.CRITICAL:
      case MaintenanceSeverity.HIGH:
        return 'error';
      case MaintenanceSeverity.MEDIUM:
        return 'warning';
      case MaintenanceSeverity.LOW:
      default:
        return 'success';
    }
  };

  const getSeverityIcon = (severity: MaintenanceSeverity) => {
    switch (severity) {
      case MaintenanceSeverity.CRITICAL: return 'alert-circle';
      case MaintenanceSeverity.HIGH: return 'alert';
      case MaintenanceSeverity.MEDIUM: return 'alert-outline';
      case MaintenanceSeverity.LOW: return 'information';
      default: return 'information-outline';
    }
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={{ marginBottom: theme.spacing.sm }}>
        <Row>
          <MaterialCommunityIcons 
            name={getSeverityIcon(severity)} 
            size={20} 
            color={severity === MaintenanceSeverity.CRITICAL || severity === MaintenanceSeverity.HIGH 
              ? theme.colors.error 
              : severity === MaintenanceSeverity.MEDIUM 
              ? theme.colors.warning 
              : theme.colors.success
            } 
          />
          <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
            <BodyText>{message}</BodyText>
            <Caption>
              {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Caption>
          </Column>
          <Badge variant={getSeverityVariant(severity)}>
            <BadgeText>{severity}</BadgeText>
          </Badge>
        </Row>
      </Card>
    </TouchableOpacity>
  );
};

export const MasterAgentDashboard: React.FC = () => {
  const { user } = useAuth();

  // Check user role and render appropriate dashboard
  if (user?.role === UserRole.ADMIN || user?.role === UserRole.FLEET_MANAGER) {
    return <AdminDashboard />;
  }

  // Customer dashboard continues below
  const {
    isInitialized,
    status,
    systemHealth,
    workerAgents,
    performance,
    taskQueue,
    addTask,
    processVehicle,
    getSystemStatus,
    initialize,
    cleanup,
  } = useMasterAgent();

  const { logout } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'agents' | 'alerts'>('overview');

  const agents = Object.values(workerAgents);
  const systemStatus = getSystemStatus();
  const isCoordinating = status === 'active';
  const completedTasks = taskQueue.filter(task => task.status === 'completed').length;
  const pendingTasks = taskQueue.filter(task => task.status === 'pending').length;
  
  const recentAlerts = [
    {
      severity: MaintenanceSeverity.HIGH,
      message: 'Engine temperature critical in Vehicle VH-001',
      timestamp: new Date(Date.now() - 5 * 60000),
    },
    {
      severity: MaintenanceSeverity.MEDIUM,
      message: 'Brake pads wear detected in Vehicle VH-003',
      timestamp: new Date(Date.now() - 15 * 60000),
    },
    {
      severity: MaintenanceSeverity.LOW,
      message: 'Routine maintenance due for Vehicle VH-005',
      timestamp: new Date(Date.now() - 30 * 60000),
    },
  ];

  // Dummy data for the new system overview
  const systemMetrics = {
    vehicleNumber: 'VH-001',
    licensePlate: 'ABC-1234',
    appointments: 5,
    alerts: 3,
  };

  // Dummy data for performance overview
  const performanceMetrics = {
    vehicleUptime: 95.7, // percentage
    pof: 87.3, // Probability of Failure percentage
  };

  // Dummy data for current customer's maintenance history
  const maintenanceHistory: Array<{
    id: string;
    customerName: string;
    vehicleNumber: string;
    lastAppointment: Date;
    serviceType: string;
    status: 'completed' | 'pending' | 'scheduled';
    nextDue: Date;
  }> = [
    {
      id: '1',
      customerName: 'Last Service',
      vehicleNumber: 'Oil Change - 2 days ago',
      lastAppointment: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      serviceType: 'Mileage: 45,230 km',
      status: 'completed' as const,
      nextDue: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
    {
      id: '2',
      customerName: 'Last Service',
      vehicleNumber: 'Brake Inspection - 30 days ago',
      lastAppointment: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      serviceType: 'Service Center: Downtown',
      status: 'completed' as const,
      nextDue: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    },
    {
      id: '3',
      customerName: 'Last Service',
      vehicleNumber: 'Engine Diagnostic - Scheduled',
      lastAppointment: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      serviceType: 'Technician: John M.',
      status: 'scheduled' as const,
      nextDue: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    },
  ];

  const coordinateAgents = async () => {
    try {
      console.log('Starting agent coordination...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Agent coordination completed successfully');
    } catch (error) {
      Alert.alert('Error', 'Agent coordination failed');
    }
  };

  const pauseCoordination = () => {
    Alert.alert('Info', 'Coordination paused by user');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (!isInitialized) {
        await initialize();
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    } finally {
      setRefreshing(false);
    }
  };

  const handleAgentPress = (agentId: string) => {
    Alert.alert('Agent Details', `Showing details for agent: ${agentId}`);
  };

  const handleMaintenancePress = (maintenanceId: string) => {
    const maintenance = maintenanceHistory.find(m => m.id === maintenanceId);
    if (maintenance) {
      Alert.alert(
        'Maintenance Details', 
        `Customer: ${maintenance.customerName}\nVehicle: ${maintenance.vehicleNumber}\nLast Service: ${maintenance.serviceType}\nStatus: ${maintenance.status}`
      );
    }
  };

  const handleAlertPress = (message: string) => {
    Alert.alert('Alert Details', message);
  };

  const handleLogout = async () => {
    console.log('Logout button pressed'); // Debug log
    
    // Simple approach - direct logout without confirmation for debugging
    try {
      console.log('Calling logout function directly'); // Debug log
      await logout();
      console.log('Logout completed successfully'); // Debug log
    } catch (error) {
      console.error('Logout failed:', error); // Debug log
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
    return cleanup;
  }, [isInitialized, initialize, cleanup]);

  return (
    <ThemeProvider theme={theme}>
      <SafeContainer>
        <AnimatedScreen>
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: theme.spacing.md }}
          >
            {/* User Header */}
            <Card style={{ marginBottom: theme.spacing.md }}>
              <Row justify="space-between" style={{ alignItems: 'center' }}>
                <Row style={{ alignItems: 'center' }}>
                  <View style={{
                    width: 50,
                    height: 50,
                    borderRadius: 25,
                    backgroundColor: theme.colors.primary,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: theme.spacing.md
                  }}>
                    <MaterialCommunityIcons 
                      name="account" 
                      size={28} 
                      color="#ffffff" 
                    />
                  </View>
                  <Column>
                    <Title level={3}>{user?.firstName} {user?.lastName}</Title>
                    <Caption>{user?.role.replace('_', ' ').toUpperCase()}</Caption>
                    <Caption style={{ color: theme.colors.textSecondary }}>{user?.email}</Caption>
                  </Column>
                </Row>
                <TouchableOpacity 
                  onPress={handleLogout}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialCommunityIcons 
                    name="logout" 
                    size={24} 
                    color={theme.colors.error} 
                  />
                </TouchableOpacity>
              </Row>
            </Card>

            {/* Header */}
            <Row justify="space-between" style={{ marginBottom: theme.spacing.lg }}>
              <Column>
                <Title level={1}>My Vehicle</Title>
                <BodyText secondary>Personal vehicle dashboard</BodyText>
              </Column>
              <MaterialCommunityIcons 
                name="car" 
                size={32} 
                color={theme.colors.primary} 
              />
            </Row>

            {/* System Status */}
            <Card style={{ marginBottom: theme.spacing.lg }}>
              <Row justify="space-between">
                <Column>
                  <Title level={3}>System Status</Title>
                  <BodyText style={{ color: isCoordinating ? theme.colors.success : theme.colors.warning }}>
                    {isCoordinating ? 'Active' : 'Idle'}
                  </BodyText>
                </Column>
                <Row>
                  <AnimatedButton
                    onPress={coordinateAgents}
                    variant="primary"
                    style={{ marginRight: theme.spacing.sm }}
                  >
                    <MaterialCommunityIcons name="play" size={20} color="white" />
                    <BodyText style={{ color: 'white', marginLeft: theme.spacing.xs }}>
                      Coordinate
                    </BodyText>
                  </AnimatedButton>
                  <AnimatedButton
                    onPress={pauseCoordination}
                    variant="outline"
                  >
                    <MaterialCommunityIcons name="pause" size={20} color={theme.colors.primary} />
                  </AnimatedButton>
                </Row>
              </Row>
            </Card>

            {/* System Metrics */}
            <Title level={3} style={{ marginBottom: theme.spacing.md }}>System Overview</Title>
            <Row style={{ marginBottom: theme.spacing.lg }}>
              <SystemMetric
                title="Vehicle No."
                value={systemMetrics.vehicleNumber}
                icon="car"
                color={theme.colors.primary}
              />
              <SystemMetric
                title="License Plate"
                value={systemMetrics.licensePlate}
                icon="card-text"
                color={theme.colors.secondary}
              />
            </Row>
            <Row style={{ marginBottom: theme.spacing.lg }}>
              <SystemMetric
                title="Appointments"
                value={systemMetrics.appointments}
                icon="calendar-check"
                color={theme.colors.success}
              />
              <SystemMetric
                title="Alerts"
                value={systemMetrics.alerts}
                icon="alert-circle"
                color={theme.colors.error}
              />
            </Row>

            {/* Navigation Tabs */}
            <Row justify="space-around" style={{ marginBottom: theme.spacing.lg }}>
              {(['overview', 'agents', 'alerts'] as const).map((tab) => (
                <AnimatedButton
                  key={tab}
                  onPress={() => setSelectedTab(tab)}
                  variant={selectedTab === tab ? 'primary' : 'outline'}
                  style={{ flex: 1, marginHorizontal: theme.spacing.xs }}
                >
                  <BodyText 
                    style={{ 
                      color: selectedTab === tab ? 'white' : theme.colors.primary,
                      textTransform: 'capitalize' 
                    }}
                  >
                    {tab === 'agents' ? 'Maintenance' : tab}
                  </BodyText>
                </AnimatedButton>
              ))}
            </Row>

            {/* Content based on selected tab */}
            {selectedTab === 'agents' && (
              <>
                <Title level={3} style={{ marginBottom: theme.spacing.md }}>
                  My Maintenance History ({maintenanceHistory.length})
                </Title>
                {maintenanceHistory.map((maintenance) => (
                  <MaintenanceHistoryCard
                    key={maintenance.id}
                    id={maintenance.id}
                    customerName={maintenance.customerName}
                    vehicleNumber={maintenance.vehicleNumber}
                    lastAppointment={maintenance.lastAppointment}
                    serviceType={maintenance.serviceType}
                    status={maintenance.status}
                    nextDue={maintenance.nextDue}
                    onPress={() => handleMaintenancePress(maintenance.id)}
                  />
                ))}
              </>
            )}

            {selectedTab === 'alerts' && (
              <>
                <Title level={3} style={{ marginBottom: theme.spacing.md }}>
                  Recent Alerts ({recentAlerts.length})
                </Title>
                {recentAlerts.map((alert, index) => (
                  <AlertItem
                    key={index}
                    severity={alert.severity}
                    message={alert.message}
                    timestamp={alert.timestamp}
                    onPress={() => handleAlertPress(alert.message)}
                  />
                ))}
              </>
            )}

            {selectedTab === 'overview' && (
              <>
                <Title level={3} style={{ marginBottom: theme.spacing.md }}>Performance Overview</Title>
                <Card>
                  <Row justify="space-between">
                    <Column style={{ flex: 1 }}>
                      <Caption>Vehicle Uptime</Caption>
                      <Title level={2} style={{ color: theme.colors.success }}>
                        {performanceMetrics.vehicleUptime}%
                      </Title>
                    </Column>
                    <Column style={{ flex: 1 }}>
                      <Caption>PoF (Probability of Failure)</Caption>
                      <Title level={2} style={{ 
                        color: performanceMetrics.pof > 80 
                          ? theme.colors.error 
                          : performanceMetrics.pof > 60 
                          ? theme.colors.warning 
                          : theme.colors.success 
                      }}>
                        {performanceMetrics.pof}%
                      </Title>
                    </Column>
                  </Row>
                </Card>
              </>
            )}

            <Spacer size="xxl" />
          </ScrollView>
        </AnimatedScreen>
      </SafeContainer>
    </ThemeProvider>
  );
};