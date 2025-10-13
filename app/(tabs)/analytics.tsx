import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeProvider } from 'styled-components/native';

// Import styled components and animations
import { theme } from '../../styles/theme';
import {
  SafeContainer,
  Title,
  BodyText,
  Row,
  Column,
  Spacer,
} from '../../styles/components';
import { AnimatedScreen, AnimatedButton } from '../../styles/animationsSimple';

// Import existing components
import { ServiceScheduler } from '../../components/ServiceScheduler';
import { RCAAnalytics } from '../../components/RCAAnalytics';

export default function AnalyticsScreen() {
  const [activeView, setActiveView] = useState<'scheduling' | 'rca'>('scheduling');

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
                <Title level={1}>Analytics & Operations</Title>
                <BodyText secondary>
                  Service Scheduling & Root Cause Analysis Management
                </BodyText>
              </Column>
              <MaterialCommunityIcons 
                name="chart-line" 
                size={32} 
                color={theme.colors.primary} 
              />
            </Row>

            {/* Toggle Buttons */}
            <Row justify="space-between" style={{ marginBottom: theme.spacing.xl }}>
              <AnimatedButton
                onPress={() => setActiveView('scheduling')}
                variant={activeView === 'scheduling' ? 'primary' : 'outline'}
                style={{ flex: 1, marginRight: theme.spacing.sm }}
              >
                <MaterialCommunityIcons 
                  name="calendar-clock" 
                  size={20} 
                  color={activeView === 'scheduling' ? 'white' : theme.colors.primary} 
                />
                <BodyText style={{ 
                  color: activeView === 'scheduling' ? 'white' : theme.colors.primary, 
                  marginLeft: theme.spacing.xs 
                }}>
                  Scheduling
                </BodyText>
              </AnimatedButton>
              
              <AnimatedButton
                onPress={() => setActiveView('rca')}
                variant={activeView === 'rca' ? 'primary' : 'outline'}
                style={{ flex: 1, marginLeft: theme.spacing.sm }}
              >
                <MaterialCommunityIcons 
                  name="chart-tree" 
                  size={20} 
                  color={activeView === 'rca' ? 'white' : theme.colors.primary} 
                />
                <BodyText style={{ 
                  color: activeView === 'rca' ? 'white' : theme.colors.primary, 
                  marginLeft: theme.spacing.xs 
                }}>
                  RCA Analytics
                </BodyText>
              </AnimatedButton>
            </Row>

            {/* Content */}
            {activeView === 'scheduling' && (
              <>
                <Row style={{ marginBottom: theme.spacing.md }}>
                  <MaterialCommunityIcons 
                    name="calendar-clock" 
                    size={24} 
                    color={theme.colors.success} 
                  />
                  <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                    <Title level={3}>Service Scheduling</Title>
                    <BodyText secondary>
                      AI-powered appointment scheduling and resource optimization
                    </BodyText>
                  </Column>
                </Row>
                <ServiceScheduler />
              </>
            )}

            {activeView === 'rca' && (
              <>
                <Row style={{ marginBottom: theme.spacing.md }}>
                  <MaterialCommunityIcons 
                    name="chart-tree" 
                    size={24} 
                    color={theme.colors.error} 
                  />
                  <Column style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                    <Title level={3}>Root Cause Analysis</Title>
                    <BodyText secondary>
                      Deep dive into failure patterns and maintenance insights
                    </BodyText>
                  </Column>
                </Row>
                <RCAAnalytics />
              </>
            )}

            <Spacer size="xxl" />
          </ScrollView>
        </AnimatedScreen>
      </SafeContainer>
    </ThemeProvider>
  );
}