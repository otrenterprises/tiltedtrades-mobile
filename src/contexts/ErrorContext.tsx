/**
 * @file ErrorContext.tsx
 * @description Global error state management and error display utilities for TiltedTrades Mobile.
 * Provides integration with React Query error handling via getQueryErrorHandler.
 */

import React, { createContext, useContext, useReducer, useMemo, useCallback } from "react";
import { Alert } from "react-native";

// Types
interface ErrorState {
  error: Error | null;
  errorMessage: string | null;
}

type ErrorAction =
  | { type: "SET_ERROR"; payload: { error: Error | null; errorMessage: string | null } }
  | { type: "CLEAR_ERROR" };

interface ErrorContextValue extends ErrorState {
  setError: (error: Error | string) => void;
  clearError: () => void;
  showErrorAlert: (message: string, title?: string) => void;
}

// Initial State
const initialState: ErrorState = {
  error: null,
  errorMessage: null,
};

// Reducer
const errorReducer = (state: ErrorState, action: ErrorAction): ErrorState => {
  switch (action.type) {
    case "SET_ERROR":
      return {
        ...state,
        error: action.payload.error,
        errorMessage: action.payload.errorMessage,
      };
    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
        errorMessage: null,
      };
    default:
      return state;
  }
};

// Context
const ErrorContext = createContext<ErrorContextValue | undefined>(undefined);

// Provider
export const ErrorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(errorReducer, initialState);

  const clearError = useCallback(() => {
    dispatch({ type: "CLEAR_ERROR" });
  }, []);

  const showErrorAlert = useCallback(
    (message: string, title: string = "Error") => {
      Alert.alert(title, message, [{ text: "OK", onPress: clearError }]);
    },
    [clearError],
  );

  const setError = useCallback(
    (error: Error | string) => {
      const anError = error instanceof Error ? error : new Error(error);
      const message = anError.message || "An unexpected error occurred.";
      dispatch({
        type: "SET_ERROR",
        payload: { error: anError, errorMessage: message },
      });
      showErrorAlert(message);
    },
    [showErrorAlert],
  );

  const value = useMemo<ErrorContextValue>(
    () => ({
      ...state,
      setError,
      clearError,
      showErrorAlert,
    }),
    [state, setError, clearError, showErrorAlert],
  );

  return <ErrorContext.Provider value={value}>{children}</ErrorContext.Provider>;
};

// Hook
export const useError = (): ErrorContextValue => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error("useError must be used within an ErrorProvider");
  }
  return context;
};

// React Query Error Handler
export const getQueryErrorHandler = (setError: (error: Error | string) => void) => {
  return (error: unknown) => {
    if (error instanceof Error) {
      setError(error);
    } else if (typeof error === "string") {
      setError(error);
    } else {
      setError("An unknown error occurred during data fetching.");
    }
  };
};
