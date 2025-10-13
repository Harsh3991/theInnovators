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
import { SecurityMonitor } from '../../components/SecurityMonitor';

export default function SecurityScreen() {
  return (
    <ThemeProvider theme={theme}>
      <SafeContainer>
        <AnimatedScreen>
          {/* Header */}
          <Row justify="space-between" style={{ padding: theme.spacing.md }}>
            <Column>
              <Title level={1}>Security Monitor</Title>
              <BodyText secondary>UEBA & Security Analytics</BodyText>
            </Column>
            <MaterialCommunityIcons 
              name="shield-check" 
              size={32} 
              color={theme.colors.primary} 
            />
          </Row>
          
          <SecurityMonitor />
        </AnimatedScreen>
      </SafeContainer>
    </ThemeProvider>
  );
}