import React, { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import { Pressable, ViewStyle } from 'react-native';
import { theme } from './theme';

// Animated Screen Container with Fade-in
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
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  useEffect(() => {
    opacity.value = withTiming(1, { duration });
    translateY.value = withTiming(0, { duration });
  }, [duration, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[{ flex: 1 }, style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

// Animated Button with Bounce effect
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
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSequence(
        withSpring(1.05, { damping: 15, stiffness: 300 }),
        withSpring(1, { damping: 15, stiffness: 300 })
      );
    }
  };

  const handlePress = () => {
    if (!disabled) {
      scale.value = withSequence(
        withSpring(0.9, { damping: 15, stiffness: 300 }),
        withSpring(1, { damping: 15, stiffness: 300 })
      );
      runOnJS(onPress)();
    }
  };

  useEffect(() => {
    opacity.value = withTiming(disabled ? 0.5 : 1, { duration: 200 });
  }, [disabled, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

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
          shadowColor: theme.colors.shadow,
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
    ...getButtonStyle(),
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled}
    >
      <Animated.View style={[buttonStyle, style, animatedStyle]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};