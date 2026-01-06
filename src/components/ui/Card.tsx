import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingStyles: Record<string, ViewStyle> = {
  none: {},
  sm: { padding: 12 },
  md: { padding: 16 },
  lg: { padding: 24 },
};

export function Card({ children, style, padding = "md" }: CardProps): React.JSX.Element {
  return <View style={[styles.card, paddingStyles[padding], style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
  },
});

export default Card;
