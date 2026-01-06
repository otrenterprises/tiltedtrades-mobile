/**
 * @file User Service - AWS API Gateway Implementation
 *
 * Handles user profile and preferences API calls for the TiltedTrades mobile app.
 * All endpoints use :userId placeholder which is automatically replaced by the API client interceptor.
 */

import { apiClient } from "./client";
import type {
  UserProfile,
  UserPreferences,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  BrokerMappingsResponse,
  UserAccount,
} from "@/types/api/user.types";
import type { UploadStatusResponse } from "@/types/api/common.types";

/**
 * API Endpoints - :userId is replaced by the API client interceptor
 */
const ENDPOINTS = {
  profile: "/api/users/:userId/profile",
  preferences: "/api/users/:userId/preferences",
  brokerMappings: "/api/users/:userId/broker-mappings",
  accounts: "/api/users/:userId/accounts",
  uploadStatus: "/api/users/:userId/upload",
};

/**
 * User service for managing profile and preferences data.
 * All userId placeholders are automatically replaced by the API client.
 */
export const userService = {
  /**
   * Get current user's profile
   * @returns Promise resolving to UserProfile or null if not found
   */
  async getProfile(): Promise<UserProfile | null> {
    console.log("API: getProfile called");

    try {
      const response = await apiClient.get<UserProfile>(ENDPOINTS.profile);
      return response;
    } catch (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
  },

  /**
   * Update current user's profile
   * @param updates - Profile fields to update
   * @returns Promise resolving to updated UserProfile
   * @throws Error if update fails
   */
  async updateProfile(updates: UpdateProfileRequest): Promise<UserProfile> {
    console.log("API: updateProfile called", updates);

    try {
      const response = await apiClient.put<UserProfile>(ENDPOINTS.profile, updates);
      return response;
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  },

  /**
   * Get current user's preferences
   * @returns Promise resolving to UserPreferences or null if not found
   */
  async getPreferences(): Promise<UserPreferences | null> {
    console.log("API: getPreferences called");

    try {
      const response = await apiClient.get<UserPreferences>(ENDPOINTS.preferences);
      return response;
    } catch (error) {
      console.error("Error fetching preferences:", error);
      return null;
    }
  },

  /**
   * Update current user's preferences
   * @param updates - Preference fields to update
   * @returns Promise resolving to updated UserPreferences
   * @throws Error if update fails
   */
  async updatePreferences(updates: UpdatePreferencesRequest): Promise<UserPreferences> {
    console.log("API: updatePreferences called", updates);

    try {
      const response = await apiClient.put<UserPreferences>(ENDPOINTS.preferences, updates);
      return response;
    } catch (error) {
      console.error("Error updating preferences:", error);
      throw error;
    }
  },

  /**
   * Legacy alias for getPreferences
   * @deprecated Use getPreferences instead
   */
  async getSettings(): Promise<UserPreferences | null> {
    return this.getPreferences();
  },

  /**
   * Legacy alias for updatePreferences
   * @deprecated Use updatePreferences instead
   */
  async updateSettings(updates: UpdatePreferencesRequest): Promise<UserPreferences> {
    return this.updatePreferences(updates);
  },

  /**
   * Get available broker mappings for file upload
   * @returns Promise resolving to BrokerMappingsResponse with available formats
   */
  async getBrokerMappings(): Promise<BrokerMappingsResponse> {
    console.log("API: getBrokerMappings called");

    try {
      const response = await apiClient.get<BrokerMappingsResponse>(ENDPOINTS.brokerMappings);
      return response;
    } catch (error) {
      console.error("Error fetching broker mappings:", error);
      // Return default AMP mapping as fallback
      return {
        mappings: [
          {
            mappingId: "amp-cqg",
            displayName: "AMP Futures / CQG",
            description: "AMP Futures platform (CQG) Excel export format",
            fileTypes: ["xlsx", "xls"],
            instrumentTypes: ["Futures"],
            defaultInstrumentType: "Futures",
          },
        ],
      };
    }
  },

  /**
   * Get user's distinct broker/account combinations
   * @returns Promise resolving to array of UserAccount
   */
  async getUserAccounts(): Promise<UserAccount[]> {
    console.log("API: getUserAccounts called");

    try {
      const response = await apiClient.get<UserAccount[]>(ENDPOINTS.accounts);
      return response;
    } catch (error) {
      console.error("Error fetching user accounts:", error);
      return [];
    }
  },

  /**
   * Get upload status for a specific upload
   * @param uploadId - The unique upload identifier
   * @returns Promise resolving to UploadStatusResponse
   * @throws Error if status retrieval fails
   */
  async getUploadStatus(uploadId: string): Promise<UploadStatusResponse> {
    console.log("API: getUploadStatus called", uploadId);

    try {
      const response = await apiClient.get<UploadStatusResponse>(
        `${ENDPOINTS.uploadStatus}/${uploadId}`,
      );
      return response;
    } catch (error) {
      console.error("Error fetching upload status:", error);
      throw error;
    }
  },
};

export default userService;
