/**
 * @file ErrorMessage.tsx
 * @description Reusable error display component with optional retry button.
 */

import { memo, ReactNode } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  "text-primary": "#F8FAFC",
  loss: "#EF4444",
};

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  icon?: ReactNode;
}

export const ErrorMessage = memo<ErrorMessageProps>(({ message, onRetry, icon }) => {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.messageText}>{message}</Text>
      {onRetry && (
        <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: theme.secondary,
    borderRadius: 8,
    elevation: 5,
    justifyContent: "center",
    marginHorizontal: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  iconContainer: {
    marginBottom: 8,
  },
  messageText: {
    color: theme.loss,
    fontSize: 16,
    marginBottom: 12,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.accent,
    borderRadius: 5,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryButtonText: {
    color: theme["text-primary"],
    fontSize: 16,
    fontWeight: "bold",
  },
});
