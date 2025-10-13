import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Dimensions, Modal, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';

// Import our styled components and animations
import { AnimatedScreen } from '../styles/animationsSimple';
import {
  BodyText,
  Caption,
  Card,
  Column,
  Row,
  SafeContainer,
  Spacer,
  Title
} from '../styles/components';
import { theme } from '../styles/theme';

// Import hooks
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

// Import components
import { RoleBasedDemo } from './RoleBasedDemo';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  // System Metric Styles
  systemMetricContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    minHeight: 120, // Ensure consistent height across grid items
  },
  systemMetricContent: {
    padding: 16,
  },
  systemMetricIconRow: {
    alignItems: 'center',
    marginBottom: 12,
  },
  systemMetricIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  systemMetricTitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  systemMetricValue: {
    fontSize: 18,
    fontWeight: '700',
  },

  // Action Card Styles
  actionCardContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    minHeight: 80, // Consistent height for action cards
  },
  actionCardContent: {
    padding: 20,
  },
  actionCardRow: {
    alignItems: 'center',
  },
  actionCardIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCardTextContainer: {
    marginLeft: 20,
    flex: 1,
  },
  actionCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionCardDescription: {
    fontSize: 13,
  },
  actionCardChevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Performance Metric Styles
  performanceMetricContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    minHeight: 120, // Consistent height for performance metrics
  },
  performanceMetricContent: {
    padding: 16,
  },
  performanceMetricTitle: {
    fontSize: 12,
    marginBottom: 6,
  },
  performanceMetricValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  performanceTrendRow: {
    alignItems: 'center',
  },
  performanceTrendIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  performanceTrendText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Profile Card Styles
  profileCard: {
    backgroundColor: 'linear-gradient(135deg, rgba(116, 142, 242, 0.1) 0%, rgba(233, 196, 106, 0.1) 100%)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(116, 142, 242, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 24,
  },
  profileCardContent: {
    padding: 24,
  },
  profileRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileInfoRow: {
    alignItems: 'center',
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  profileTextContainer: {
    marginLeft: 20,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 13,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(231, 76, 60, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(231, 76, 60, 0.2)',
  },

  // Header Styles
  headerContainer: {
    marginBottom: 32,
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Section Styles
  sectionContainer: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 24,
  },
  
  // Grid Layouts (CSS Grid-like behavior using Flexbox)
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,     // Vertical spacing between rows
    columnGap: 16,  // Horizontal spacing between columns
  },
  gridItem: {
    width: '47%', // Slightly less than 50% to account for gap
    minHeight: 120,
    flexShrink: 0,  // Prevent shrinking
    flexGrow: 0,    // Prevent growing
  },
  actionCardsContainer: {
    marginBottom: 24,
  },
  actionCardGrid: {
    flexDirection: 'column',
    rowGap: 16, // Consistent spacing between action cards
  },
  actionCardGridItem: {
    width: '100%', // Full width for action cards since they're larger
    minHeight: 80,
    flexShrink: 0,
  },

  // Legacy styles (keeping for compatibility)
  metricsRow: {
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  spacer: {
    width: 16,
  },

  // Scroll Container
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    position: 'absolute',
    top: 40,
    right: 16,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    padding: 8,
  },
});

interface SystemMetricProps {
  title: string;
  value: string;
  icon: string;
  variant?: 'primary' | 'success' | 'warning' | 'error';
  onPress?: () => void;
}

const SystemMetric: React.FC<SystemMetricProps> = ({ 
  title, 
  value, 
  icon, 
  variant = 'primary', 
  onPress 
}) => {
  const getColor = () => {
    switch (variant) {
      case 'success': return theme.colors.success;
      case 'warning': return theme.colors.warning;
      case 'error': return theme.colors.error;
      default: return theme.colors.primary;
    }
  };

  return (
    <View style={styles.gridItem}>
      <TouchableOpacity onPress={onPress} disabled={!onPress} activeOpacity={0.8}>
        <Card style={styles.systemMetricContainer}>
          <View style={styles.systemMetricContent}>
            <Column>
              <Row style={styles.systemMetricIconRow}>
                <View style={[
                  styles.systemMetricIconContainer,
                  { backgroundColor: `${getColor()}15` }
                ]}>
                  <MaterialCommunityIcons 
                    name={icon as any} 
                    size={20} 
                    color={getColor()} 
                  />
                </View>
              </Row>
              <Caption style={[
                styles.systemMetricTitle,
                { color: theme.colors.textSecondary }
              ]}>
                {title}
              </Caption>
              <Title level={3} style={[
                styles.systemMetricValue,
                { color: theme.colors.text }
              ]}>
                {value}
              </Title>
            </Column>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
};

interface ActionCardProps {
  title: string;
  description: string;
  icon: string;
  variant?: 'primary' | 'success' | 'warning' | 'error';
  onPress: () => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ 
  title, 
  description, 
  icon, 
  variant = 'primary',
  onPress 
}) => {
  const getColor = () => {
    switch (variant) {
      case 'success': return theme.colors.success;
      case 'warning': return theme.colors.warning;
      case 'error': return theme.colors.error;
      default: return theme.colors.primary;
    }
  };

  return (
    <View style={styles.actionCardGridItem}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <Card style={[
          styles.actionCardContainer,
          { 
            borderColor: `${getColor()}10`,
            shadowColor: getColor(),
          }
        ]}>
          <View style={styles.actionCardContent}>
            <Row style={styles.actionCardRow}>
              <View style={[
                styles.actionCardIconContainer,
                { backgroundColor: `${getColor()}15` }
              ]}>
                <MaterialCommunityIcons 
                  name={icon as any} 
                  size={28} 
                  color={getColor()} 
                />
              </View>
              <Column style={styles.actionCardTextContainer}>
                <Title level={4} style={[
                  styles.actionCardTitle,
                  { color: theme.colors.text }
                ]}>
                  {title}
                </Title>
                <Caption style={[
                  styles.actionCardDescription,
                  { color: theme.colors.textSecondary }
                ]}>
                  {description}
                </Caption>
              </Column>
              <View style={[
                styles.actionCardChevronContainer,
                { backgroundColor: `${theme.colors.textSecondary}10` }
              ]}>
                <MaterialCommunityIcons 
                  name="chevron-right" 
                  size={18} 
                  color={theme.colors.textSecondary} 
                />
              </View>
            </Row>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
};

interface PerformanceMetricProps {
  title: string;
  value: string;
  subtitle: string;
  trend: 'up' | 'down' | 'stable';
  onPress?: () => void;
}

const PerformanceMetric: React.FC<PerformanceMetricProps> = ({
  title,
  value,
  subtitle,
  trend,
  onPress
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      default: return 'trending-neutral';
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up': return theme.colors.success;
      case 'down': return theme.colors.error;
      default: return theme.colors.textSecondary;
    }
  };

  return (
    <View style={styles.gridItem}>
      <TouchableOpacity onPress={onPress} disabled={!onPress} activeOpacity={0.8}>
        <Card style={[
          styles.performanceMetricContainer,
          {
            borderColor: `${getTrendColor()}15`,
            shadowColor: getTrendColor(),
          }
        ]}>
          <View style={styles.performanceMetricContent}>
            <Column>
              <Caption style={[
                styles.performanceMetricTitle,
                { color: theme.colors.textSecondary }
              ]}>
                {title}
              </Caption>
              <Title level={3} style={[
                styles.performanceMetricValue,
                { color: theme.colors.text }
              ]}>
                {value}
              </Title>
              <Row style={styles.performanceTrendRow}>
                <View style={[
                  styles.performanceTrendIconContainer,
                  { backgroundColor: `${getTrendColor()}20` }
                ]}>
                  <MaterialCommunityIcons 
                    name={getTrendIcon() as any} 
                    size={14} 
                    color={getTrendColor()} 
                  />
                </View>
                <Caption style={[
                  styles.performanceTrendText,
                  { color: getTrendColor() }
                ]}>
                  {subtitle}
                </Caption>
              </Row>
            </Column>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
};

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [showRoleDemo, setShowRoleDemo] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleCustomerEngagement = () => {
    // Check if user has permission to access Customer Engagement
    if (!user || ![UserRole.ADMIN, UserRole.MANAGER].includes(user.role)) {
      Alert.alert(
        'Access Denied', 
        'You do not have permission to access the Customer Engagement Center. Only admin and manager roles can access this feature.',
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }
    
    Alert.alert('Navigation', 'Redirecting to Customer Engagement Center...');
  };

  const handleSchedules = () => {
    Alert.alert('Navigation', 'Opening Schedules Management...');
  };

  const handlePerformance = () => {
    Alert.alert('Navigation', 'Opening Performance Analytics...');
  };

  const handleServiceReports = () => {
    Alert.alert(
      'Access Invalid', 
      'Access to Service Reports is currently invalid. Showing role-based access demo instead.',
      [
        { 
          text: 'OK', 
          onPress: () => setShowRoleDemo(true)
        }
      ]
    );
  };

  const handleCapaInsights = () => {
    Alert.alert('Navigation', 'Opening CAPA Insights...');
  };

  const handleThroughput = () => {
    Alert.alert('Navigation', 'Opening Throughput Analysis...');
  };

  const showroomName = user?.role === 'admin' ? 'Audi Showroom' : 'Audi Service Center';
  const roleTitle = user?.role === 'admin' ? 'Admin Dashboard' : 'Manager Dashboard';

  return (
    <ThemeProvider theme={theme}>
      <SafeContainer>
        <AnimatedScreen>
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.scrollContainer}
          >
            {/* User Profile Card */}
            <Card style={[
              styles.profileCard,
              { shadowColor: theme.colors.primary }
            ]}>
              <View style={styles.profileCardContent}>
                <Row style={styles.profileRow}>
                  <Row style={styles.profileInfoRow}>
                    <View style={[
                      styles.profileAvatar,
                      { 
                        backgroundColor: theme.colors.primary,
                        shadowColor: theme.colors.primary,
                      }
                    ]}>
                      <MaterialCommunityIcons 
                        name={user?.role === 'admin' ? 'shield-account' : 'account-tie'} 
                        size={32} 
                        color="white" 
                      />
                    </View>
                    <Column style={styles.profileTextContainer}>
                      <Title level={3} style={[
                        styles.profileName,
                        { color: theme.colors.text }
                      ]}>
                        {user?.firstName} {user?.lastName}
                      </Title>
                      <Caption style={[
                        styles.profileRole,
                        { color: theme.colors.primary }
                      ]}>
                        {user?.role?.replace('_', ' ').toUpperCase()}
                      </Caption>
                      <Caption style={[
                        styles.profileEmail,
                        { color: theme.colors.textSecondary }
                      ]}>
                        {user?.email}
                      </Caption>
                    </Column>
                  </Row>
                  <TouchableOpacity 
                    onPress={handleLogout}
                    style={styles.logoutButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    activeOpacity={0.7}
                  >
                    <MaterialCommunityIcons 
                      name="logout" 
                      size={22} 
                      color={theme.colors.error} 
                    />
                  </TouchableOpacity>
                </Row>
              </View>
            </Card>

            {/* Header */}
            <View style={styles.headerContainer}>
              <Row style={styles.headerRow}>
                <Column style={styles.headerTextContainer}>
                  <Title level={1} style={[
                    styles.headerTitle,
                    { color: theme.colors.text }
                  ]}>
                    {roleTitle}
                  </Title>
                  <BodyText style={[
                    styles.headerSubtitle,
                    { color: theme.colors.textSecondary }
                  ]}>
                    {showroomName} Management
                  </BodyText>
                </Column>
                <View style={[
                  styles.headerIconContainer,
                  { backgroundColor: `${theme.colors.primary}15` }
                ]}>
                  <MaterialCommunityIcons 
                    name={user?.role === 'admin' ? 'shield-crown' : 'briefcase'} 
                    size={36} 
                    color={theme.colors.primary} 
                  />
                </View>
              </Row>
            </View>

            {/* System Overview Section */}
            <View style={styles.sectionContainer}>
              <Title level={3} style={[
                styles.sectionTitle,
                { color: theme.colors.text }
              ]}>
                System Overview
              </Title>
              
              <View style={styles.gridContainer}>
                <SystemMetric
                  title="Showroom"
                  value={showroomName.split(' ')[0]} // "Audi"
                  icon="store"
                  variant="primary"
                  onPress={() => Alert.alert('Showroom', `Managing ${showroomName}`)}
                />
                <SystemMetric
                  title="Vehicles Scheduled"
                  value="47"
                  icon="car-multiple"
                  variant="success"
                  onPress={() => Alert.alert('Scheduled Vehicles', 'View all scheduled vehicles')}
                />
                <SystemMetric
                  title="Completed Today"
                  value="23"
                  icon="check-circle"
                  variant="success"
                  onPress={() => Alert.alert('Completed Services', 'View completed services')}
                />
                <SystemMetric
                  title="Active Alerts"
                  value="5"
                  icon="alert-circle"
                  variant="warning"
                  onPress={() => Alert.alert('Active Alerts', 'View system alerts')}
                />
              </View>
            </View>

            {/* Action Cards Section */}
            <View style={styles.actionCardsContainer}>
              <Title level={3} style={[
                styles.sectionTitle,
                { color: theme.colors.text }
              ]}>
                Quick Actions
              </Title>
              
              <View style={styles.actionCardGrid}>
                <ActionCard
                  title="Customer Engagement Hub"
                  description="Fleet management and customer center"
                  icon="account-group"
                  variant="primary"
                  onPress={handleCustomerEngagement}
                />

                <ActionCard
                  title="Reports"
                  description="Access reports and role-based demo"
                  icon="clipboard-text"
                  variant="warning"
                  onPress={handleServiceReports}
                />

                <ActionCard
                  title="Schedules"
                  description="View and manage service schedules"
                  icon="calendar-clock"
                  variant="success"
                  onPress={handleSchedules}
                />

                <ActionCard
                  title="Performance"
                  description="System performance analytics"
                  icon="chart-line"
                  variant="warning"
                  onPress={handlePerformance}
                />
              </View>
            </View>

            {/* Performance Overview Section */}
            <View style={styles.sectionContainer}>
              <Title level={3} style={[
                styles.sectionTitle,
                { color: theme.colors.text }
              ]}>
                Performance Overview
              </Title>

              <View style={styles.gridContainer}>
                <PerformanceMetric
                  title="CAPA Insights"
                  value="94.2%"
                  subtitle="+2.1% this week"
                  trend="up"
                  onPress={handleCapaInsights}
                />
                <PerformanceMetric
                  title="Throughput"
                  value="847"
                  subtitle="vehicles/week"
                  trend="up"
                  onPress={handleThroughput}
                />
              </View>
            </View>

            <Spacer size="xl" />
          </ScrollView>
        </AnimatedScreen>

        {/* Role-Based Access Demo Modal */}
        <Modal
          animationType="slide"
          transparent={false}
          visible={showRoleDemo}
          onRequestClose={() => setShowRoleDemo(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowRoleDemo(false)}
              >
                <MaterialCommunityIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <RoleBasedDemo />
          </View>
        </Modal>
      </SafeContainer>
    </ThemeProvider>
  );
};

export default AdminDashboard;