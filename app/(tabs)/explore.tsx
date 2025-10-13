import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView } from 'react-native';
import { ThemeProvider } from 'styled-components/native';

// Import styled components and animations
import { AnimatedButton, AnimatedScreen } from '../../styles/animationsSimple';
import {
    BodyText,
    Column,
    Row,
    SafeContainer,
    Spacer,
    Title,
} from '../../styles/components';
import { theme } from '../../styles/theme';

// Import existing components
import { Authorized } from '../../components/Authorized';
import { CustomerEngagement } from '../../components/CustomerEngagement';
import { UserRoleDisplay } from '../../components/UserRoleDisplay';
import { VehicleHealthMonitor } from '../../components/VehicleHealthMonitor';
import { ROLE_SETS } from '../../utils/roleUtils';

export default function FleetManagementScreen() {
  return (
    <ThemeProvider theme={theme}>
      <SafeContainer>
        <AnimatedScreen>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: theme.spacing.md }}
          >
            {/* Header */}
            <Row justify="space-between" style={{ marginBottom: theme.spacing.xl }}>
              <Column style={{ flex: 1 }}>
                <Title level={1}>Fleet Management</Title>
                <BodyText secondary>
                  Customer Relations & Vehicle Fleet Overview
                </BodyText>
              </Column>
              <MaterialCommunityIcons 
                name="car-multiple" 
                size={32} 
                color={theme.colors.primary} 
              />
            </Row>

            {/* User Role Display for Testing */}
            <UserRoleDisplay />

            {/* Quick Actions */}
            <Row justify="space-between" style={{ marginBottom: theme.spacing.xl }}>
              <AnimatedButton
                onPress={() => console.log('View All Vehicles')}
                variant="primary"
                style={{ flex: 1, marginRight: theme.spacing.sm }}
              >
                <MaterialCommunityIcons name="car-multiple" size={20} color="white" />
                <BodyText style={{ color: 'white', marginLeft: theme.spacing.xs }}>
                  All Vehicles
                </BodyText>
              </AnimatedButton>
              
              <AnimatedButton
                onPress={() => console.log('Add Vehicle')}
                variant="secondary"
                style={{ flex: 1, marginLeft: theme.spacing.sm }}
              >
                <MaterialCommunityIcons name="plus" size={20} color={theme.colors.primary} />
                <BodyText style={{ color: theme.colors.primary, marginLeft: theme.spacing.xs }}>
                  Add Vehicle
                </BodyText>
              </AnimatedButton>
            </Row>

            {/* Customer Engagement Section - Only for Admin and Manager */}
            <Authorized allowedRoles={ROLE_SETS.CUSTOMER_ENGAGEMENT}>
              <Row style={{ marginBottom: theme.spacing.md }}>
                <MaterialCommunityIcons 
                  name="account-group" 
                  size={24} 
                  color={theme.colors.secondary} 
                />
                <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                  <Title level={3}>Customer Engagement Center</Title>
                  <BodyText secondary>
                    AI-powered customer communication, service scheduling, and relationship management
                  </BodyText>
                </Column>
              </Row>
              
              <CustomerEngagement />
            </Authorized>
            
            <Spacer size="lg" />

            {/* Fleet Health Section */}
            <Row style={{ marginBottom: theme.spacing.md }}>
              <MaterialCommunityIcons 
                name="heart-pulse" 
                size={24} 
                color={theme.colors.success} 
              />
              <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                <Title level={3}>Fleet Health Overview</Title>
                <BodyText secondary>
                  Real-time monitoring and health assessment across your entire vehicle fleet
                </BodyText>
              </Column>
            </Row>
            
            <VehicleHealthMonitor />

            <Spacer size="xxl" />
          </ScrollView>
        </AnimatedScreen>
      </SafeContainer>
    </ThemeProvider>
  );
}


