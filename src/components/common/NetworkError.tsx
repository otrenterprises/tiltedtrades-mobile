/**
 * @file NetworkError.tsx
 * @description Specialized error component for network issues.
 */

import { memo } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { AlertTriangle } from "lucide-react-native";

const theme = {
  background: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  loss: "#EF4444",
};

/**
 * Props for the NetworkError component.
 */
interface NetworkErrorProps {
  /**
   * Optional callback function to be called when the retry button is pressed.
   */
  onRetry?: () => void;
  /**
   * Optional message to display. Defaults to 'Network error. Please check your connection.'.
   */
  message?: string;
}

/**
 * A specialized error component for displaying network-related issues.
 * It includes an alert icon, a customizable message, and an optional retry button.
 *
 * @param {NetworkErrorProps} props The component props.
 * @returns {React.ReactElement} The rendered NetworkError component.
 */
export const NetworkError = memo<NetworkErrorProps>(
  ({ onRetry, message = "Network error. Please check your connection." }) => {
    return (
      <View style={styles.container}>
        <AlertTriangle size={48} color={theme.loss} />
        <Text style={styles.messageText}>{message}</Text>
        {onRetry && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: theme.background,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  messageText: {
    color: theme.textPrimary,
    fontSize: 16,
    marginBottom: 24,
    marginTop: 16,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.accent,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryButtonText: {
    color: theme.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
});
