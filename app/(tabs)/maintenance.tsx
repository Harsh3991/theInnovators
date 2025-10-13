import React from 'react';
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
} from '../../styles/components';
import { AnimatedScreen } from '../../styles/animationsSimple';

// Import existing component
import { PredictiveMaintenanceCard } from '../../components/PredictiveMaintenanceCard';

export default function MaintenanceScreen() {
  return (
    <ThemeProvider theme={theme}>
      <SafeContainer>
        <AnimatedScreen>
          {/* Header */}
          <Row justify="space-between" style={{ padding: theme.spacing.md }}>
            <Column>
              <Title level={1}>Predictive AI</Title>
              <BodyText secondary>AI-powered maintenance predictions</BodyText>
            </Column>
            <MaterialCommunityIcons 
              name="tools" 
              size={32} 
              color={theme.colors.primary} 
            />
          </Row>
          
          <PredictiveMaintenanceCard />
        </AnimatedScreen>
      </SafeContainer>
    </ThemeProvider>
  );
}