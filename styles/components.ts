import styled from 'styled-components/native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, Theme } from './theme';

interface StyledComponentProps {
  theme?: Theme;
}

// Container Components
export const Container = styled.View<StyledComponentProps>`
  flex: 1;
  background-color: ${({ theme }) => theme?.colors?.background || '#F8F9FA'};
`;

export const SafeContainer = styled.SafeAreaView<StyledComponentProps>`
  flex: 1;
  background-color: ${({ theme }) => theme?.colors?.background || '#F8F9FA'};
`;

export const Card = styled.View<StyledComponentProps & { shadow?: keyof Theme['shadows'] }>`
  background-color: ${({ theme }) => theme?.colors?.surface || '#FFFFFF'};
  border-radius: ${({ theme }) => theme?.borderRadius?.md || 12}px;
  padding: ${({ theme }) => theme?.spacing?.md || 16}px;
  margin: ${({ theme }) => theme?.spacing?.sm || 8}px;
  shadow-offset: ${({ theme, shadow = 'medium' }) => 
    `${theme?.shadows?.[shadow]?.shadowOffset?.width || 0}px ${theme?.shadows?.[shadow]?.shadowOffset?.height || 4}px`};
  shadow-opacity: ${({ theme, shadow = 'medium' }) => theme?.shadows?.[shadow]?.shadowOpacity || 0.15};
  shadow-radius: ${({ theme, shadow = 'medium' }) => theme?.shadows?.[shadow]?.shadowRadius || 8}px;
  shadow-color: ${({ theme }) => theme?.colors?.shadow || 'rgba(0, 0, 0, 0.15)'};
  elevation: ${({ theme, shadow = 'medium' }) => theme?.shadows?.[shadow]?.elevation || 6};
`;

// Button Components
export const ButtonContainer = styled.TouchableOpacity<StyledComponentProps & { variant?: 'primary' | 'secondary' | 'outline' }>`
  border-radius: ${({ theme }) => theme?.borderRadius?.md || 12}px;
  padding: ${({ theme }) => theme?.spacing?.md || 16}px;
  margin: ${({ theme }) => theme?.spacing?.sm || 8}px;
  min-height: 52px;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  ${({ variant, theme }) => {
    switch (variant) {
      case 'outline':
        return `
          border: 2px solid ${theme?.colors?.primary || '#007AFF'};
          background-color: transparent;
        `;
      case 'secondary':
        return `
          background-color: ${theme?.colors?.surfaceSecondary || '#F5F5F7'};
        `;
      default:
        return `
          background-color: ${theme?.colors?.primary || '#007AFF'};
          shadow-offset: 0px 4px;
          shadow-opacity: 0.15;
          shadow-radius: 8px;
          shadow-color: ${theme?.colors?.shadow || 'rgba(0, 0, 0, 0.15)'};
          elevation: 6;
        `;
    }
  }}
`;

export const GradientButton = styled(LinearGradient).attrs<{ colors?: string[] }>(({ colors }: { colors?: string[] }) => ({
  colors: colors || theme.gradients.primary,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 0 },
}))<{ colors?: string[] }>`
  border-radius: ${theme.borderRadius.md}px;
  padding: ${theme.spacing.md}px;
  margin: ${theme.spacing.sm}px;
  min-height: 52px;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.2;
  shadow-radius: 8px;
  shadow-color: ${theme.colors.shadow};
  elevation: 6;
`;

export const ButtonText = styled.Text<StyledComponentProps & { variant?: 'primary' | 'secondary' | 'outline' }>`
  font-size: ${({ theme }) => theme?.typography?.body?.fontSize || 16}px;
  font-weight: ${({ theme }) => theme?.typography?.h4?.fontWeight || '600'};
  margin-left: ${({ theme }) => theme?.spacing?.sm || 8}px;
  color: ${({ variant, theme }) => {
    switch (variant) {
      case 'outline':
        return theme?.colors?.primary || '#007AFF';
      case 'secondary':
        return theme?.colors?.text || '#1D1D1F';
      default:
        return '#FFFFFF';
    }
  }};
`;

// Text Components
export const Title = styled.Text<StyledComponentProps & { level?: 1 | 2 | 3 | 4 }>`
  color: ${({ theme }) => theme?.colors?.text || '#1D1D1F'};
  ${({ level = 1, theme }) => {
    const styles = theme?.typography?.[`h${level}` as keyof Theme['typography']] || theme?.typography?.h1;
    return `
      font-size: ${styles?.fontSize || 32}px;
      font-weight: ${styles?.fontWeight || '700'};
      line-height: ${styles?.lineHeight || 40}px;
    `;
  }}
  margin-bottom: ${({ theme }) => theme?.spacing?.sm || 8}px;
`;

export const BodyText = styled.Text<StyledComponentProps & { secondary?: boolean }>`
  font-size: ${({ theme }) => theme?.typography?.body?.fontSize || 16}px;
  font-weight: ${({ theme }) => theme?.typography?.body?.fontWeight || '400'};
  line-height: ${({ theme }) => theme?.typography?.body?.lineHeight || 24}px;
  color: ${({ secondary, theme }) => 
    secondary ? (theme?.colors?.textSecondary || '#6E6E73') : (theme?.colors?.text || '#1D1D1F')};
  margin-bottom: ${({ theme }) => theme?.spacing?.xs || 4}px;
`;

export const Caption = styled.Text<StyledComponentProps>`
  font-size: ${({ theme }) => theme?.typography?.caption?.fontSize || 14}px;
  font-weight: ${({ theme }) => theme?.typography?.caption?.fontWeight || '400'};
  line-height: ${({ theme }) => theme?.typography?.caption?.lineHeight || 20}px;
  color: ${({ theme }) => theme?.colors?.textSecondary || '#6E6E73'};
`;

// Layout Components
export const Row = styled.View<StyledComponentProps & { justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' }>`
  flex-direction: row;
  align-items: center;
  justify-content: ${({ justify = 'flex-start' }) => justify};
  flex-wrap: wrap;
`;

export const Column = styled.View<StyledComponentProps & { align?: 'flex-start' | 'center' | 'flex-end' }>`
  flex-direction: column;
  align-items: ${({ align = 'flex-start' }) => align};
`;

export const Spacer = styled.View<{ size?: keyof Theme['spacing'] }>`
  height: ${({ size = 'md' }) => theme.spacing[size]}px;
  width: ${({ size = 'md' }) => theme.spacing[size]}px;
`;

// Input Components
export const Input = styled.TextInput<StyledComponentProps>`
  background-color: ${({ theme }) => theme?.colors?.surface || '#FFFFFF'};
  border: 1px solid ${({ theme }) => theme?.colors?.overlay || 'rgba(0, 0, 0, 0.1)'};
  border-radius: ${({ theme }) => theme?.borderRadius?.md || 12}px;
  padding: ${({ theme }) => theme?.spacing?.md || 16}px;
  margin: ${({ theme }) => theme?.spacing?.sm || 8}px;
  font-size: ${({ theme }) => theme?.typography?.body?.fontSize || 16}px;
  color: ${({ theme }) => theme?.colors?.text || '#1D1D1F'};
  min-height: 52px;
`;

// Status Components
export const Badge = styled.View<StyledComponentProps & { variant?: 'success' | 'warning' | 'error' }>`
  background-color: ${({ variant = 'success', theme }) => {
    switch (variant) {
      case 'warning':
        return theme?.colors?.warning || '#FF9500';
      case 'error':
        return theme?.colors?.error || '#FF3B30';
      default:
        return theme?.colors?.success || '#34C759';
    }
  }};
  border-radius: ${({ theme }) => theme?.borderRadius?.sm || 8}px;
  padding: ${({ theme }) => theme?.spacing?.xs || 4}px ${({ theme }) => theme?.spacing?.sm || 8}px;
  align-self: flex-start;
`;

export const BadgeText = styled.Text<StyledComponentProps>`
  color: #FFFFFF;
  font-size: ${({ theme }) => theme?.typography?.small?.fontSize || 12}px;
  font-weight: ${({ theme }) => theme?.typography?.h4?.fontWeight || '600'};
`;