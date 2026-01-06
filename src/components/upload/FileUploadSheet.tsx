/**
 * @file FileUploadSheet.tsx
 * @description A React Native bottom sheet component for file uploads.
 */

import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Picker } from "@react-native-picker/picker";
import type { DocumentPickerAsset } from "expo-document-picker";
import { useUploadFile } from "@/hooks/useUpload";
import { useBrokerMappings } from "@/hooks/useSettings";
import Button from "@/components/ui/Button";
import UploadProgress from "./UploadProgress";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  profit: "#10B981",
  loss: "#EF4444",
  border: "#334155",
  backdrop: "rgba(0, 0, 0, 0.5)",
};

/**
 * Props for the FileUploadSheet component.
 */
interface FileUploadSheetProps {
  /**
   * Whether the sheet is visible.
   */
  isVisible: boolean;
  /**
   * Callback fired when the sheet is closed.
   */
  onClose: () => void;
  /**
   * Callback fired on successful upload.
   */
  onSuccess: () => void;
}

/**
 * A bottom sheet modal for selecting a file and a broker mapping, and uploading it.
 * @param {FileUploadSheetProps} props The component props.
 * @returns {React.ReactElement} The rendered component.
 */
const FileUploadSheet: React.FC<FileUploadSheetProps> = ({ isVisible, onClose, onSuccess }) => {
  const [selectedFile, setSelectedFile] = useState<DocumentPickerAsset | null>(null);
  const [selectedBroker, setSelectedBroker] = useState<string | null>(null);

  const { brokerMappings, isLoading: isLoadingMappings } = useBrokerMappings();

  const { uploadFile, isUploading, progress } = useUploadFile({
    mappingId: selectedBroker ?? undefined,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
    onError: () => {
      // The hook handles showing an alert.
      // We could add more logic here if needed.
    },
  });

  useEffect(() => {
    // Set default broker when mappings load
    if (!selectedBroker && brokerMappings.length > 0) {
      setSelectedBroker(brokerMappings[0].mappingId);
    }
  }, [brokerMappings, selectedBroker]);

  useEffect(() => {
    // Reset state when sheet is closed
    if (!isVisible) {
      setSelectedFile(null);
      // Don't reset selectedBroker, keep the last selection for convenience.
    }
  }, [isVisible]);

  const handleSelectFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
          "application/vnd.ms-excel", // .xls
          "text/csv", // .csv
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setSelectedFile(result.assets[0]);
      }
    } catch (err) {
      console.error("Error picking document:", err);
    }
  };

  const handleUpload = () => {
    if (selectedFile && selectedBroker) {
      uploadFile(selectedFile);
    }
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheetContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Upload Statement</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        {isUploading ? (
          <View style={styles.progressContainer}>
            <UploadProgress progress={progress / 100} />
            <Text style={styles.fileNameText}>{selectedFile?.name}</Text>
          </View>
        ) : (
          <>
            <View style={styles.content}>
              <Button variant="secondary" onPress={handleSelectFile}>
                <Text>Select File</Text>
              </Button>
              {selectedFile && (
                <Text style={styles.fileInfoText}>
                  {selectedFile.name} ({formatBytes(selectedFile.size ?? 0)})
                </Text>
              )}
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Broker / Platform</Text>
              {isLoadingMappings ? (
                <ActivityIndicator color={theme.accent} />
              ) : (
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={selectedBroker}
                    onValueChange={(itemValue) => setSelectedBroker(itemValue)}
                    style={styles.picker}
                    itemStyle={styles.pickerItem}
                    dropdownIconColor={theme.textPrimary}
                  >
                    {brokerMappings.map((mapping) => (
                      <Picker.Item
                        key={mapping.mappingId}
                        label={mapping.displayName}
                        value={mapping.mappingId}
                        color={theme.textPrimary}
                      />
                    ))}
                  </Picker>
                </View>
              )}
            </View>
          </>
        )}

        <View style={styles.footer}>
          <Button
            onPress={handleUpload}
            disabled={!selectedFile || !selectedBroker || isUploading}
            loading={isUploading}
          >
            <Text>Upload</Text>
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: theme.backdrop,
    flex: 1,
  },
  closeButtonText: {
    color: theme.accent,
    fontSize: 16,
  },
  content: {
    alignItems: "center",
    paddingVertical: 24,
  },
  fileInfoText: {
    color: theme.textSecondary,
    fontSize: 14,
    marginTop: 16,
  },
  fileNameText: {
    color: theme.textSecondary,
    marginTop: 16,
  },
  footer: {
    marginTop: 16,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 16,
  },
  picker: {
    color: theme.textPrimary,
  },
  pickerContainer: {
    marginBottom: 24,
  },
  pickerItem: {
    backgroundColor: theme.secondary,
    color: theme.textPrimary,
  },
  pickerLabel: {
    color: theme.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  pickerWrapper: {
    backgroundColor: theme.secondary,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
  },
  progressContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  sheetContainer: {
    backgroundColor: theme.primary,
    borderColor: theme.border,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    padding: 16,
    paddingBottom: 32,
    position: "absolute",
    right: 0,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 20,
    fontWeight: "600",
  },
});

export { FileUploadSheet };
export default FileUploadSheet;
