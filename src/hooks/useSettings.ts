/**
 * @file useSettings Hook
 *
 * Manages user settings and preferences with TanStack Query for the TiltedTrades mobile app.
 * Provides hooks for fetching and updating user profile and preferences with optimistic updates.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { userService } from "@/services/api/user.service";
import { useAuth } from "@/contexts/AuthContext";
import type {
  UserProfile,
  UserPreferences,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  TimezoneOption,
  DateFormatOption,
  CurrencyOption,
  BrokerMapping,
  UserAccount,
} from "@/types/api/user.types";

/**
 * Query keys for user data caching
 */
export const USER_QUERY_KEYS = {
  profile: () => ["profile"] as const,
  preferences: () => ["preferences"] as const,
  brokerMappings: () => ["brokerMappings"] as const,
  userAccounts: () => ["userAccounts"] as const,
};

/**
 * Hook for fetching and updating user profile
 * @returns Profile data, loading state, error, and update function
 */
export function useUserProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  const profileQuery = useQuery({
    queryKey: USER_QUERY_KEYS.profile(),
    queryFn: async (): Promise<UserProfile | null> => {
      console.log("useUserProfile: fetching from API");
      return userService.getProfile();
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const updateProfileMutation = useMutation({
    mutationFn: (updates: UpdateProfileRequest) => userService.updateProfile(updates),
    onSuccess: (data) => {
      queryClient.setQueryData(USER_QUERY_KEYS.profile(), data);
    },
    onError: (error: Error) => {
      Alert.alert("Error", `Failed to update profile: ${error.message}`);
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    error: profileQuery.error,
    refetch: profileQuery.refetch,
    updateProfile: updateProfileMutation.mutate,
    updateProfileAsync: updateProfileMutation.mutateAsync,
    isUpdating: updateProfileMutation.isPending,
  };
}

/**
 * Hook for fetching and updating user preferences
 * @returns Preferences data, loading state, error, and update function
 */
export function useUserPreferences() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  const preferencesQuery = useQuery({
    queryKey: USER_QUERY_KEYS.preferences(),
    queryFn: async (): Promise<UserPreferences | null> => {
      console.log("useUserPreferences: fetching from API");
      return userService.getPreferences();
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: (updates: UpdatePreferencesRequest) => userService.updatePreferences(updates),
    onSuccess: (data) => {
      queryClient.setQueryData(USER_QUERY_KEYS.preferences(), data);
    },
    onError: (error: Error) => {
      Alert.alert("Error", `Failed to update preferences: ${error.message}`);
    },
  });

  return {
    preferences: preferencesQuery.data,
    isLoading: preferencesQuery.isLoading,
    error: preferencesQuery.error,
    refetch: preferencesQuery.refetch,
    updatePreferences: updatePreferencesMutation.mutate,
    updatePreferencesAsync: updatePreferencesMutation.mutateAsync,
    isUpdating: updatePreferencesMutation.isPending,
  };
}

/**
 * Hook for fetching available broker mappings
 * @returns Broker mappings data, loading state, and error
 */
export function useBrokerMappings() {
  const { user } = useAuth();
  const userId = user?.userId || "";

  const brokerMappingsQuery = useQuery({
    queryKey: USER_QUERY_KEYS.brokerMappings(),
    queryFn: async (): Promise<BrokerMapping[]> => {
      console.log("useBrokerMappings: fetching from API");
      const response = await userService.getBrokerMappings();
      return response.mappings;
    },
    enabled: !!userId,
    staleTime: 10 * 60 * 1000, // 10 minutes - broker mappings rarely change
  });

  return {
    brokerMappings: brokerMappingsQuery.data ?? [],
    isLoading: brokerMappingsQuery.isLoading,
    error: brokerMappingsQuery.error,
    refetch: brokerMappingsQuery.refetch,
  };
}

/**
 * Hook for fetching user's broker/account combinations
 * @returns User accounts data, loading state, and error
 */
export function useUserAccounts() {
  const { user } = useAuth();
  const userId = user?.userId || "";

  const userAccountsQuery = useQuery({
    queryKey: USER_QUERY_KEYS.userAccounts(),
    queryFn: async (): Promise<UserAccount[]> => {
      console.log("useUserAccounts: fetching from API");
      return userService.getUserAccounts();
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    accounts: userAccountsQuery.data ?? [],
    isLoading: userAccountsQuery.isLoading,
    error: userAccountsQuery.error,
    refetch: userAccountsQuery.refetch,
  };
}

/**
 * Combined hook for both profile and preferences
 * Convenience hook that provides access to all settings data and update functions
 * @returns Combined profile and preferences data with update functions
 */
export function useSettings() {
  const profile = useUserProfile();
  const preferences = useUserPreferences();

  return {
    // Profile data and methods
    profile: profile.profile,
    updateProfile: profile.updateProfile,
    updateProfileAsync: profile.updateProfileAsync,
    isProfileUpdating: profile.isUpdating,
    refetchProfile: profile.refetch,

    // Preferences data and methods
    preferences: preferences.preferences,
    updatePreferences: preferences.updatePreferences,
    updatePreferencesAsync: preferences.updatePreferencesAsync,
    isPreferencesUpdating: preferences.isUpdating,
    refetchPreferences: preferences.refetch,

    // Combined states
    isLoading: profile.isLoading || preferences.isLoading,
    error: profile.error || preferences.error,
    isUpdating: profile.isUpdating || preferences.isUpdating,
  };
}

// ============================================================================
// Helper Functions for Settings Options
// ============================================================================

/**
 * Get available timezone options for picker
 * @returns Array of timezone options with value and label
 */
export function getTimezones(): TimezoneOption[] {
  return [
    { value: "UTC", label: "UTC" },
    { value: "America/New_York", label: "Eastern Time (New York)" },
    { value: "America/Chicago", label: "Central Time (Chicago)" },
    { value: "America/Denver", label: "Mountain Time (Denver)" },
    { value: "America/Los_Angeles", label: "Pacific Time (Los Angeles)" },
    { value: "America/Phoenix", label: "Arizona (Phoenix)" },
    { value: "America/Anchorage", label: "Alaska (Anchorage)" },
    { value: "Pacific/Honolulu", label: "Hawaii (Honolulu)" },
    { value: "Europe/London", label: "London" },
    { value: "Europe/Paris", label: "Paris" },
    { value: "Europe/Berlin", label: "Berlin" },
    { value: "Europe/Zurich", label: "Zurich" },
    { value: "Asia/Tokyo", label: "Tokyo" },
    { value: "Asia/Shanghai", label: "Shanghai" },
    { value: "Asia/Hong_Kong", label: "Hong Kong" },
    { value: "Asia/Singapore", label: "Singapore" },
    { value: "Asia/Dubai", label: "Dubai" },
    { value: "Australia/Sydney", label: "Sydney" },
    { value: "Australia/Melbourne", label: "Melbourne" },
  ];
}

/**
 * Get available date format options for picker
 * @returns Array of date format options with value, label, and example
 */
export function getDateFormats(): DateFormatOption[] {
  return [
    { value: "MM/DD/YYYY", label: "03/15/2024", example: "03/15/2024" },
    { value: "DD/MM/YYYY", label: "15/03/2024", example: "15/03/2024" },
    { value: "YYYY-MM-DD", label: "2024-03-15", example: "2024-03-15" },
    { value: "MMM DD, YYYY", label: "Mar 15, 2024", example: "Mar 15, 2024" },
    { value: "DD MMM YYYY", label: "15 Mar 2024", example: "15 Mar 2024" },
    { value: "YYYY/MM/DD", label: "2024/03/15", example: "2024/03/15" },
  ];
}

/**
 * Get available currency options for picker
 * @returns Array of currency options with value, label, and symbol
 */
export function getCurrencies(): CurrencyOption[] {
  return [
    { value: "USD", label: "US Dollar ($)", symbol: "$" },
    { value: "EUR", label: "Euro", symbol: "\u20ac" },
    { value: "GBP", label: "British Pound", symbol: "\u00a3" },
    { value: "JPY", label: "Japanese Yen", symbol: "\u00a5" },
    { value: "CAD", label: "Canadian Dollar (C$)", symbol: "C$" },
    { value: "AUD", label: "Australian Dollar (A$)", symbol: "A$" },
    { value: "CHF", label: "Swiss Franc (CHF)", symbol: "CHF" },
    { value: "CNY", label: "Chinese Yuan", symbol: "\u00a5" },
    { value: "INR", label: "Indian Rupee", symbol: "\u20b9" },
    { value: "MXN", label: "Mexican Peso", symbol: "$" },
    { value: "BRL", label: "Brazilian Real (R$)", symbol: "R$" },
  ];
}

/**
 * Get available theme options
 * @returns Array of theme options
 */
export function getThemeOptions() {
  return [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "auto", label: "System Default" },
  ] as const;
}

/**
 * Get available trade matching method options
 * @returns Array of calculation method options
 */
export function getCalculationMethods() {
  return [
    { value: "fifo", label: "FIFO (First In, First Out)" },
    { value: "perPosition", label: "Per Position" },
  ] as const;
}

/**
 * Get available calendar view options
 * @returns Array of calendar view options
 */
export function getCalendarViewOptions() {
  return [
    { value: "month", label: "Month View" },
    { value: "week", label: "Week View" },
    { value: "day", label: "Day View" },
  ] as const;
}

export default useSettings;
