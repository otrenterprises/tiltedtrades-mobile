/**
 * Authentication Context for TiltedTrades Mobile
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
  useMemo,
} from "react";
import { AppState, AppStateStatus } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth/auth.service";
import type {
  User,
  AuthState,
  AuthContextValue,
  SignInParams,
  SignUpParams,
  ConfirmSignUpParams,
  ResetPasswordParams,
  ConfirmResetPasswordParams,
} from "@/types/auth/auth.types";

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_USER"; payload: User | null }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SIGN_IN_SUCCESS"; payload: User }
  | { type: "SIGN_OUT_SUCCESS" }
  | { type: "CLEAR_ERROR" };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_USER":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
      };
    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false };
    case "SIGN_IN_SUCCESS":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case "SIGN_OUT_SUCCESS":
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const queryClient = useQueryClient();

  const checkAuthState = useCallback(async (silent: boolean = false) => {
    try {
      if (!silent) dispatch({ type: "SET_LOADING", payload: true });
      const isAuth = await authService.isAuthenticated();
      if (isAuth) {
        const user = await authService.getCurrentUser();
        dispatch({ type: "SET_USER", payload: user });
      } else {
        dispatch({ type: "SET_USER", payload: null });
      }
    } catch {
      dispatch({ type: "SET_USER", payload: null });
    }
  }, []);

  useEffect(() => {
    checkAuthState();
  }, [checkAuthState]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") checkAuthState(true);
    };
    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, [checkAuthState]);

  const signIn = useCallback(async (params: SignInParams) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const user = await authService.signIn(params);
      dispatch({ type: "SIGN_IN_SUCCESS", payload: user });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const signUp = useCallback(async (params: SignUpParams) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      await authService.signUp(params);
      dispatch({ type: "SET_LOADING", payload: false });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const confirmSignUp = useCallback(async (params: ConfirmSignUpParams) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const user = await authService.confirmSignUp(params);
      dispatch({ type: "SIGN_IN_SUCCESS", payload: user });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      await authService.signOut();
      queryClient.clear();
      dispatch({ type: "SIGN_OUT_SUCCESS" });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, [queryClient]);

  const resetPassword = useCallback(async (params: ResetPasswordParams) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      await authService.resetPassword(params);
      dispatch({ type: "SET_LOADING", payload: false });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const confirmResetPassword = useCallback(async (params: ConfirmResetPasswordParams) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      await authService.confirmResetPassword(params);
      dispatch({ type: "SET_LOADING", payload: false });
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const resendConfirmationCode = useCallback(async (email: string) => {
    try {
      await authService.resendConfirmationCode(email);
    } catch (error: unknown) {
      dispatch({ type: "SET_ERROR", payload: (error as Error).message });
      throw error;
    }
  }, []);

  const clearError = useCallback(() => dispatch({ type: "CLEAR_ERROR" }), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      resetPassword,
      confirmResetPassword,
      resendConfirmationCode,
      clearError,
    }),
    [
      state,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      resetPassword,
      confirmResetPassword,
      resendConfirmationCode,
      clearError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export default AuthContext;
