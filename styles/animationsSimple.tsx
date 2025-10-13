import React from 'react';
import { View, ViewStyle, TouchableOpacity } from 'react-native';

// Simplified versions without reanimated to avoid worklets issues

// Simple Screen Container without animations
interface AnimatedScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  duration?: number;
}

export const AnimatedScreen: React.FC<AnimatedScreenProps> = ({
  children,
  style,
  duration = 800,
}) => {
  return (
    <View style={[{ flex: 1 }, style]}>
      {children}
    </View>
  );
};

// Simple Button without bounce animations
interface AnimatedButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  style?: ViewStyle;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  onPress,
  style,
  variant = 'primary',
  disabled = false,
}) => {
  // Import theme colors
  const theme = {
    colors: {
      primary: '#007AFF',
      surfaceSecondary: '#F5F5F7',
    },
    borderRadius: { md: 12 },
    spacing: { md: 16, sm: 8 },
  };

  const getButtonStyle = () => {
    switch (variant) {
      case 'outline':
        return {
          borderWidth: 2,
          borderColor: theme.colors.primary,
          backgroundColor: 'transparent',
        };
      case 'secondary':
        return {
          backgroundColor: theme.colors.surfaceSecondary,
        };
      default:
        return {
          backgroundColor: theme.colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 6,
        };
    }
  };

  const buttonStyle = {
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    margin: theme.spacing.sm,
    minHeight: 52,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    opacity: disabled ? 0.5 : 1,
    ...getButtonStyle(),
  };

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[buttonStyle, style]}>
      {children}
    </TouchableOpacity>
  );
};