/**
 * @file API Client for TiltedTrades Mobile App
 *
 * Base Axios instance with interceptors for authentication and error handling.
 * Provides a singleton instance for all API requests with automatic token management.
 */
import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosRequestConfig,
} from "axios";
import { DeviceEventEmitter } from "react-native";
import { authService } from "@/services/auth/auth.service";
import config from "@/config/environment";

/**
 * Response data structure from API errors
 */
interface AxiosResponseData {
  error?: string | { message?: string; code?: string };
  message?: string;
}

/**
 * Custom API Error class for handling API-specific errors
 * @class ApiError
 * @extends Error
 */
export class ApiError extends Error {
  /** HTTP status code */
  status?: number;
  /** Error code (e.g., 'UNAUTHORIZED', 'NOT_FOUND') */
  code?: string;
  /** Additional error details from the response */
  details?: unknown;

  constructor(message: string, status?: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * API Client class that manages all HTTP requests to the TiltedTrades API.
 * Handles authentication, token refresh, userId replacement, and error handling.
 */
class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.api.baseUrl,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  /**
   * Sets up request and response interceptors for authentication and error handling
   */
  private setupInterceptors(): void {
    // Request interceptor - add auth token and replace userId placeholder
    this.client.interceptors.request.use(
      async (requestConfig: InternalAxiosRequestConfig) => {
        try {
          // Get and set authentication token
          const token = await authService.getIdToken();
          if (token) {
            requestConfig.headers.Authorization = `Bearer ${token}`;
          }

          // Replace :userId or {userId} in URL with actual user ID
          const user = await authService.getCurrentUser().catch(() => null);
          if (user && requestConfig.url) {
            requestConfig.url = requestConfig.url.replace(":userId", user.userId);
            requestConfig.url = requestConfig.url.replace("{userId}", user.userId);
          }

          // Safety check: abort if URL still contains userId placeholder
          if (
            requestConfig.url &&
            (requestConfig.url.includes(":userId") || requestConfig.url.includes("{userId}"))
          ) {
            console.warn(
              "API request aborted: userId placeholder not replaced (user not authenticated)",
            );
            return Promise.reject(new ApiError("User not authenticated", 401, "UNAUTHORIZED"));
          }
        } catch (error) {
          console.warn("Failed to add auth token:", error);
        }

        return requestConfig;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // Response interceptor - handle errors and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        // Handle 401 - try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            // Amplify handles token refresh automatically
            const newToken = await authService.getIdToken();
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed - emit event for AuthContext to handle
            console.log("Token refresh failed, emitting session expired event");
            DeviceEventEmitter.emit("auth:sessionExpired");
            return Promise.reject(refreshError);
          }
        }

        // Transform error to ApiError
        const apiError = this.handleError(error);
        return Promise.reject(apiError);
      },
    );
  }

  /**
   * Transforms Axios errors into ApiError instances
   * @param error - The Axios error to transform
   * @returns ApiError instance with appropriate message and code
   */
  private handleError(error: AxiosError): ApiError {
    if (!error.response) {
      // Network error
      return new ApiError("Network error. Please check your connection.", 0, "NETWORK_ERROR");
    }

    const { status, data } = error.response as {
      status: number;
      data: AxiosResponseData;
    };

    // Extract error message from response
    let message = "An error occurred";
    let code = "UNKNOWN_ERROR";

    if (data?.error) {
      if (typeof data.error === "string") {
        message = data.error;
      } else {
        message = data.error.message || message;
        code = data.error.code || code;
      }
    } else if (data?.message) {
      message = data.message;
    }

    // Handle specific status codes
    switch (status) {
      case 400:
        return new ApiError(message || "Bad request", status, "BAD_REQUEST", data);
      case 401:
        return new ApiError(message || "Unauthorized", status, "UNAUTHORIZED", data);
      case 403:
        return new ApiError(message || "Forbidden", status, "FORBIDDEN", data);
      case 404:
        return new ApiError(message || "Not found", status, "NOT_FOUND", data);
      case 429:
        return new ApiError(message || "Too many requests", status, "RATE_LIMITED", data);
      case 500:
        return new ApiError(message || "Internal server error", status, "SERVER_ERROR", data);
      default:
        return new ApiError(message, status, code, data);
    }
  }

  /**
   * Performs a GET request
   * @param url - The URL path (userId placeholders will be replaced automatically)
   * @param params - Optional query parameters
   * @returns Promise resolving to the response data
   */
  async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  /**
   * Performs a POST request
   * @param url - The URL path
   * @param data - Request body data
   * @param requestConfig - Optional Axios request configuration
   * @returns Promise resolving to the response data
   */
  async post<T, D = unknown>(
    url: string,
    data?: D,
    requestConfig?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, requestConfig);
    return response.data;
  }

  /**
   * Performs a PUT request
   * @param url - The URL path
   * @param data - Request body data
   * @returns Promise resolving to the response data
   */
  async put<T, D = unknown>(url: string, data?: D): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  /**
   * Performs a DELETE request
   * @param url - The URL path
   * @param data - Optional request body data
   * @returns Promise resolving to the response data
   */
  async delete<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.delete<T>(url, { data });
    return response.data;
  }

  /**
   * Performs a PATCH request
   * @param url - The URL path
   * @param data - Request body data
   * @returns Promise resolving to the response data
   */
  async patch<T, D = unknown>(url: string, data?: D): Promise<T> {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  /**
   * Returns the underlying Axios instance for advanced use cases
   * @returns The Axios instance
   */
  getAxiosInstance(): AxiosInstance {
    return this.client;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

export default apiClient;
