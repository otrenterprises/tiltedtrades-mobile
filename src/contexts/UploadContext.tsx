/**
 * @file Upload Context for TiltedTrades Mobile
 *
 * Manages global upload state, including:
 * - Tracking active uploads
 * - Polling for upload status
 * - Showing loading overlay during processing
 * - Invalidating queries on completion
 * - Displaying success/error alerts
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  type ReactNode,
} from "react";
import { Alert, StyleSheet, View, ActivityIndicator, Text, Modal } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./AuthContext";
import { userService } from "@/services/api/user.service";
import type { UploadStatusResponse } from "@/types/api/common.types";

/**
 * Active upload tracking
 */
interface ActiveUpload {
  /** Unique upload identifier */
  uploadId: string;
  /** Original filename */
  filename: string;
  /** Upload start time */
  startedAt: Date;
}

/**
 * Upload context value
 */
interface UploadContextType {
  /** List of currently active uploads */
  activeUploads: ActiveUpload[];
  /** Add a new upload to track */
  addUpload: (uploadId: string, filename: string) => void;
  /** Remove an upload from tracking */
  removeUpload: (uploadId: string) => void;
  /** Whether any uploads are in progress */
  isUploading: boolean;
  /** Current processing stage message */
  currentStage: string;
}

const UploadContext = createContext<UploadContextType | undefined>(undefined);

/** Polling interval in milliseconds */
const POLL_INTERVAL = 3000;

interface UploadProviderProps {
  children: ReactNode;
}

/**
 * Upload Provider Component
 *
 * Wraps the app to provide upload tracking and status polling.
 * Shows a loading overlay when uploads are being processed.
 */
export function UploadProvider({ children }: UploadProviderProps) {
  const [activeUploads, setActiveUploads] = useState<ActiveUpload[]>([]);
  const [currentStage, setCurrentStage] = useState<string>("Processing...");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Track processed uploads to prevent duplicate alerts (React Strict Mode protection)
  const processedUploadsRef = useRef<Set<string>>(new Set());

  /**
   * Add a new upload to track
   */
  const addUpload = useCallback((uploadId: string, filename: string) => {
    console.log("[UploadContext] addUpload called:", { uploadId, filename });
    setCurrentStage("Uploading file...");
    setActiveUploads((prev) => [...prev, { uploadId, filename, startedAt: new Date() }]);
  }, []);

  /**
   * Remove an upload from tracking
   */
  const removeUpload = useCallback((uploadId: string) => {
    setActiveUploads((prev) => prev.filter((u) => u.uploadId !== uploadId));
  }, []);

  /**
   * Poll for upload status
   */
  useEffect(() => {
    console.log("[UploadContext] Poll effect triggered:", {
      activeUploads: activeUploads.length,
      userId: user?.userId,
    });

    if (activeUploads.length === 0 || !user?.userId) return;

    const pollStatus = async () => {
      console.log(
        "[UploadContext] Polling status for uploads:",
        activeUploads.map((u) => u.uploadId),
      );

      for (const upload of activeUploads) {
        // Skip if already processed (check BEFORE async call to prevent race conditions)
        if (processedUploadsRef.current.has(upload.uploadId)) {
          console.log(
            "[UploadContext] Skipping already processed upload (pre-check):",
            upload.uploadId,
          );
          removeUpload(upload.uploadId);
          continue;
        }

        try {
          const status = (await userService.getUploadStatus(
            upload.uploadId,
          )) as UploadStatusResponse;

          console.log("[UploadContext] Status response:", {
            uploadId: upload.uploadId,
            status: status.status,
            stage: status.stage,
          });

          // Update stage message for display
          if (status.stage) {
            setCurrentStage(status.stage);
          }

          if (status.status === "complete") {
            // Skip if already processed (prevents duplicate alerts from React Strict Mode)
            if (processedUploadsRef.current.has(upload.uploadId)) {
              console.log("[UploadContext] Skipping already processed upload:", upload.uploadId);
              continue;
            }
            processedUploadsRef.current.add(upload.uploadId);

            // Show success alert
            const message = status.result?.message || "Upload processed successfully";
            Alert.alert("Processing Complete", message, [{ text: "OK" }]);

            // Check if any new data was actually written (skip refresh for all-duplicates)
            const executionsWritten = status.result?.executionsWritten ?? 0;
            const hasNewData = executionsWritten > 0;

            if (hasNewData) {
              // Refresh data after successful upload
              const broker =
                status.mappingId === "generic"
                  ? status.result?.broker || status.mappingId
                  : status.mappingId;

              console.log(
                `[UploadContext] Refreshing data after successful upload (${executionsWritten} new executions, broker: ${broker || "unknown"})...`,
              );

              try {
                // Invalidate relevant queries to trigger refetch
                await queryClient.invalidateQueries({ queryKey: ["trades"] });
                await queryClient.invalidateQueries({
                  queryKey: ["executions"],
                });
                await queryClient.invalidateQueries({ queryKey: ["stats"] });
                await queryClient.invalidateQueries({ queryKey: ["calendar"] });
                await queryClient.invalidateQueries({ queryKey: ["accounts"] });

                console.log("[UploadContext] Data refresh complete");
              } catch (refetchError) {
                console.error("[UploadContext] Error refreshing data:", refetchError);
                // Still show success - upload worked, just refresh failed
                // User can manually refresh if needed
              }
            } else {
              // All duplicates - no new data written, skip expensive refresh
              console.log("[UploadContext] All duplicates detected, skipping data refresh");
            }

            // Remove from active uploads
            removeUpload(upload.uploadId);
          } else if (status.status === "error") {
            // Skip if already processed (prevents duplicate alerts from React Strict Mode)
            if (processedUploadsRef.current.has(upload.uploadId)) {
              console.log("[UploadContext] Skipping already processed upload:", upload.uploadId);
              continue;
            }
            processedUploadsRef.current.add(upload.uploadId);

            // Show error alert
            const errorMessage = status.error || "Upload processing failed";
            Alert.alert("Processing Failed", errorMessage, [{ text: "OK" }]);

            // Remove from active uploads
            removeUpload(upload.uploadId);
          }
          // If still processing, continue polling
        } catch (error) {
          console.error(
            `[UploadContext] Error polling upload status for ${upload.uploadId}:`,
            error,
          );
          // Don't remove on poll error - might be transient
        }
      }
    };

    // Initial poll
    pollStatus();

    // Set up interval for continued polling
    const interval = setInterval(pollStatus, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [activeUploads, user?.userId, queryClient, removeUpload]);

  const value = useMemo<UploadContextType>(
    () => ({
      activeUploads,
      addUpload,
      removeUpload,
      isUploading: activeUploads.length > 0,
      currentStage,
    }),
    [activeUploads, addUpload, removeUpload, currentStage],
  );

  return (
    <UploadContext.Provider value={value}>
      {children}
      {/* Loading overlay when uploads are processing */}
      <Modal
        visible={activeUploads.length > 0}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>{currentStage}</Text>
            {activeUploads.length > 0 && (
              <Text style={styles.filenameText}>{activeUploads[0].filename}</Text>
            )}
          </View>
        </View>
      </Modal>
    </UploadContext.Provider>
  );
}

/**
 * Hook to access the upload context
 * @throws Error if used outside of UploadProvider
 */
export function useUploadContext(): UploadContextType {
  const context = useContext(UploadContext);
  if (context === undefined) {
    throw new Error("useUploadContext must be used within an UploadProvider");
  }
  return context;
}

const styles = StyleSheet.create({
  filenameText: {
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  loadingContainer: {
    alignItems: "center",
    backgroundColor: "#1F2937",
    borderRadius: 16,
    elevation: 8,
    minWidth: 200,
    padding: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loadingText: {
    color: "#F9FAFB",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  overlay: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    flex: 1,
    justifyContent: "center",
  },
});

export default UploadContext;
