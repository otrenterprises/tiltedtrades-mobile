import React, { memo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LoadingSpinner } from "./LoadingSpinner";

/**
 * A full-screen loading overlay component for displaying page or screen loading states.
 * It shows a loading spinner and an optional message, covering the entire screen.
 */
interface PageLoadingStateProps {
  /**
   * An optional message to display below the loading spinner.
   */
  message?: string;
  /**
   * If true, the background will be semi-transparent; otherwise, it will be solid.
   * Defaults to false (solid background).
   */
  transparent?: boolean;
}

const PageLoadingState: React.FC<PageLoadingStateProps> = memo(
  ({ message, transparent = false }) => {
    const backgroundColor = transparent ? "rgba(15, 23, 42, 0.8)" : "#0F172A";
    const textColor = "#F8FAFC";
    const spinnerColor = "#3B82F6";

    return (
      <View style={[styles.container, { backgroundColor }]}>
        <LoadingSpinner size="large" color={spinnerColor} style={styles.spinner} />
        {message && <Text style={[styles.message, { color: textColor }]}>{message}</Text>}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999, // Ensure it's on top of other content
  },
  message: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
  spinner: {
    flex: 0, // Override default flex: 1 from LoadingSpinner
  },
});

export { PageLoadingState };
