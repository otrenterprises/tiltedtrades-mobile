/**
 * @file ErrorBoundary.tsx
 * @description React Native ErrorBoundary component for catching and handling render errors in children.
 */

import React, { Component, ReactNode, ErrorInfo } from "react";
import { StyleSheet, View, Text, Button } from "react-native";

const theme = {
  primary: "#0F172A", // Used as background color
  secondary: "#1E293B",
  accent: "#3B82F6",
  "text-primary": "#F8FAFC",
  loss: "#EF4444",
};

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <View style={styles.container}>
          <Text style={styles.errorText}>
            Oops! Something went wrong.
            {this.state.error && `\n${this.state.error.message}`}
          </Text>
          <Button title="Try Again" onPress={this.handleRetry} color={theme.accent} />
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.primary, // Using primary as background
    padding: 20,
  },
  errorText: {
    color: theme.loss,
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },
});
