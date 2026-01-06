/**
 * @file src/components/common/EmptyState.tsx
 * @description Display component when lists are empty. Compatible with FlatList ListEmptyComponent.
 */

import { memo, ReactNode } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";

const theme = {
  background: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
};

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: {
    label: string;
    onPress: () => void;
  };
}

const EmptyStateComponent = ({ title, description, icon, action }: EmptyStateProps) => (
  <View style={styles.container}>
    {icon && <View style={styles.iconContainer}>{icon}</View>}
    <Text style={styles.title}>{title}</Text>
    {description && <Text style={styles.description}>{description}</Text>}
    {action && (
      <TouchableOpacity style={styles.button} onPress={action.onPress}>
        <Text style={styles.buttonText}>{action.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.accent,
    borderRadius: 8,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  buttonText: {
    color: theme.textPrimary,
    fontSize: 16,
    fontWeight: "bold",
  },
  container: {
    alignItems: "center",
    backgroundColor: theme.background,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  description: {
    color: theme.textSecondary,
    fontSize: 16,
    marginBottom: 24,
    maxWidth: "85%",
    textAlign: "center",
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
});

export const EmptyState = memo(EmptyStateComponent);
