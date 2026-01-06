/**
 * @file UploadProgress.tsx
 * @description A component to display the progress of a file upload.
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  border: "#334155",
};

interface UploadProgressProps {
  progress: number;
}

/**
 * A component to display the progress of a file upload.
 * @param {UploadProgressProps} props The props for the component.
 * @returns {React.ReactElement} The rendered component.
 */
const UploadProgress: React.FC<UploadProgressProps> = ({ progress }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Uploading... {Math.round(progress * 100)}%</Text>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    width: "100%",
  },
  progressBar: {
    backgroundColor: theme.accent,
    borderRadius: 4,
    height: "100%",
  },
  progressBarContainer: {
    backgroundColor: theme.secondary,
    borderRadius: 4,
    height: 8,
    overflow: "hidden",
  },
  text: {
    color: theme.textPrimary,
    fontFamily: "System",
    fontSize: 14,
    marginBottom: 8,
    textAlign: "center",
  },
});

export default UploadProgress;
