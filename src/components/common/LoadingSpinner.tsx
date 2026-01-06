/**
 * @file LoadingSpinner.tsx
 * @description A reusable loading spinner component for the application.
 * This component wraps the React Native ActivityIndicator, providing a consistent
 * look and feel across the app. It is memoized for performance optimization.
 */

import React, { memo } from "react";
import { ActivityIndicator, StyleSheet, View, ViewStyle } from "react-native";

// Theme colors for reference
const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  "text-primary": "#F8FAFC",
};

interface LoadingSpinnerProps {
  /**
   * The size of the spinner.
   * @default 'large'
   */
  size?: "small" | "large";

  /**
   * The color of the spinner.
   * @default theme.accent ('#3B82F6')
   */
  color?: string;

  /**
   * Optional custom styles for the container.
   */
  style?: ViewStyle;
}

const LoadingSpinnerComponent: React.FC<LoadingSpinnerProps> = ({
  size = "large",
  color = theme.accent,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});

export const LoadingSpinner = memo(LoadingSpinnerComponent);
