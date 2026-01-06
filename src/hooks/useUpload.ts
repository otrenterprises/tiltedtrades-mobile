/**
 * @file useUpload Hook for TiltedTrades Mobile
 *
 * Handles file upload operations with progress tracking.
 * Integrates with UploadContext for global status management.
 */

import { useState, useCallback } from "react";
import { Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { DocumentPickerAsset } from "expo-document-picker";
import { uploadService } from "@/services/api/upload.service";
import { useUploadContext } from "@/contexts/UploadContext";

/**
 * Error message extraction utility
 */
function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unknown error occurred";
}

/**
 * Current upload state
 */
export interface UploadState {
  /** Whether an upload is in progress */
  isUploading: boolean;
  /** Upload progress percentage (0-100) */
  progress: number;
  /** Error message if upload failed */
  error: string | null;
}

/**
 * Options for the useUploadFile hook
 */
export interface UseUploadFileOptions {
  /** Broker mapping ID (e.g., 'amp-cqg', 'generic') */
  mappingId?: string;
  /** IANA timezone for the broker */
  brokerTimezone?: string;
  /** UTC offset in hours */
  utcOffset?: number;
  /** IANA timezone for custom uploads */
  timezone?: string;
  /** Callback when upload starts */
  onStart?: () => void;
  /** Callback when upload succeeds */
  onSuccess?: (uploadId: string) => void;
  /** Callback when upload fails */
  onError?: (error: Error) => void;
}

/**
 * Hook for handling file uploads with progress tracking
 * @returns Upload functions and state
 */
export function useUploadFile(hookOptions?: UseUploadFileOptions) {
  const { addUpload } = useUploadContext();
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: 0,
    error: null,
  });

  const resetUpload = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: 0,
      error: null,
    });
  }, []);

  const uploadMutation = useMutation({
    mutationFn: async (document: DocumentPickerAsset) => {
      // Reset state and start upload
      setUploadState({
        isUploading: true,
        progress: 0,
        error: null,
      });

      hookOptions?.onStart?.();

      // Upload the file using the service
      const result = await uploadService.uploadFile(
        {
          uri: document.uri,
          name: document.name,
          type: document.mimeType,
        },
        {
          mappingId: hookOptions?.mappingId,
          brokerTimezone: hookOptions?.brokerTimezone,
          utcOffset: hookOptions?.utcOffset,
          timezone: hookOptions?.timezone,
          onProgress: (progress: number) => {
            setUploadState((prev) => ({ ...prev, progress }));
          },
          onError: (error) => {
            setUploadState((prev) => ({
              ...prev,
              isUploading: false,
              error: error.message,
            }));
          },
        },
      );

      // Return both the result and the original filename for tracking
      return { ...result, filename: document.name };
    },
    onSuccess: ({ uploadId, filename }) => {
      // Show success alert
      Alert.alert("Upload Complete", "File uploaded! Processing will begin shortly.", [
        { text: "OK" },
      ]);

      // Register upload for global status tracking
      // The UploadContext will poll for status and invalidate queries when complete
      addUpload(uploadId, filename);

      // Call success callback
      hookOptions?.onSuccess?.(uploadId);

      // Reset upload state after success
      setTimeout(() => {
        resetUpload();
      }, 1500);
    },
    onError: (error: unknown) => {
      const message = extractErrorMessage(error);

      // Show error alert
      Alert.alert("Upload Failed", message, [{ text: "OK" }]);

      setUploadState({
        isUploading: false,
        progress: 0,
        error: message,
      });

      // Call error callback
      if (hookOptions?.onError) {
        hookOptions.onError(error instanceof Error ? error : new Error(message));
      }
    },
  });

  const uploadFile = useCallback(
    (document: DocumentPickerAsset) => {
      return uploadMutation.mutate(document);
    },
    [uploadMutation],
  );

  const uploadFileAsync = useCallback(
    (document: DocumentPickerAsset) => {
      return uploadMutation.mutateAsync(document);
    },
    [uploadMutation],
  );

  return {
    /** Start a file upload */
    uploadFile,
    /** Start a file upload and return a promise */
    uploadFileAsync,
    /** Whether an upload is currently in progress */
    isUploading: uploadState.isUploading,
    /** Current upload progress (0-100) */
    progress: uploadState.progress,
    /** Error message if upload failed */
    error: uploadState.error,
    /** Reset upload state */
    resetUpload,
    /** Whether the mutation is pending */
    isPending: uploadMutation.isPending,
  };
}

// Alias for backward compatibility
export const useUpload = useUploadFile;

/**
 * Hook for uploading chart images to trade journals
 * @param tradeId - The trade ID to attach the chart to
 */
export function useChartUpload(tradeId: string) {
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: async ({
      imageUri,
      mimeType,
      caption,
    }: {
      imageUri: string;
      mimeType: string;
      caption?: string;
    }) => {
      return uploadService.uploadChart(tradeId, imageUri, mimeType, caption, {
        onProgress: (progress: number) => {
          setUploadProgress(progress);
        },
      });
    },
    onSuccess: () => {
      Alert.alert("Success", "Chart uploaded successfully!", [{ text: "OK" }]);

      // Invalidate journal query to refresh charts
      queryClient.invalidateQueries({ queryKey: ["journal", tradeId] });
      setUploadProgress(0);
    },
    onError: (error: unknown) => {
      const message = extractErrorMessage(error);
      Alert.alert("Upload Failed", message || "Chart upload failed", [{ text: "OK" }]);
      setUploadProgress(0);
    },
  });

  return {
    /** Upload a chart image */
    uploadChart: uploadMutation.mutate,
    /** Upload a chart image and return a promise */
    uploadChartAsync: uploadMutation.mutateAsync,
    /** Whether an upload is in progress */
    isUploading: uploadMutation.isPending,
    /** Current upload progress (0-100) */
    uploadProgress,
    /** Error if upload failed */
    error: uploadMutation.error,
  };
}
