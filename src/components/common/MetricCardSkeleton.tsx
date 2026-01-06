import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { SkeletonLoader } from "./SkeletonLoader";

/**
 * MetricCardSkeleton component.
 * A skeleton loader version of the MetricCard component, used to display a loading state.
 */
export const MetricCardSkeleton = memo(function MetricCardSkeleton() {
  return (
    <View style={styles.container}>
      {/* Header row */}
      <View style={styles.header}>
        <SkeletonLoader width={80} height={14} style={styles.titleSkeleton} />
        {/* Optional icon skeleton */}
        <SkeletonLoader width={20} height={20} style={styles.iconSkeleton} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <SkeletonLoader width={100} height={30} style={styles.valueSkeleton} />
        <View style={styles.footer}>
          <SkeletonLoader width={60} height={12} style={styles.subtitleSkeleton} />
          <SkeletonLoader width={50} height={12} style={styles.trendSkeleton} />
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    backgroundColor: "#1E293B", // neutralBg
    borderColor: "#334155", // neutralBorder
  },
  content: {
    gap: 4,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  iconSkeleton: {
    borderRadius: 4, // Assuming a square/rounded-square icon
    marginLeft: 8,
  },
  subtitleSkeleton: {
    borderRadius: 4,
  },
  titleSkeleton: {
    borderRadius: 4,
  },
  trendSkeleton: {
    borderRadius: 4,
  },
  valueSkeleton: {
    borderRadius: 4,
  },
});
