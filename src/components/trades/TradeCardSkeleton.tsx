import React, { memo } from "react";
import { View, StyleSheet } from "react-native";
import { SkeletonLoader } from "../common/SkeletonLoader";

/**
 * TradeCardSkeleton is a component that renders a skeleton loader
 * version of the MobileTradeCard. It's used to indicate that trade
 * data is being loaded.
 */
export const TradeCardSkeleton = memo(() => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.topLeft}>
          <SkeletonLoader width={60} height={20} />
          <View style={{ width: 10 }} />
          <SkeletonLoader width={40} height={20} />
        </View>
        <SkeletonLoader width={80} height={24} />
      </View>

      <View style={styles.middleRow}>
        <View style={styles.middleLeft}>
          <SkeletonLoader width={80} height={16} />
          <View style={{ height: 8 }} />
          <SkeletonLoader width={100} height={14} />
          <View style={{ height: 4 }} />
          <SkeletonLoader width={100} height={14} />
        </View>
        <View style={styles.middleRight}>
          <SkeletonLoader width={120} height={16} />
          <View style={{ height: 8 }} />
          <SkeletonLoader width={80} height={14} />
          <View style={{ height: 4 }} />
          <SkeletonLoader width={60} height={14} />
        </View>
      </View>

      <View style={styles.bottomRow}>
        <SkeletonLoader width={80} height={14} />
        <SkeletonLoader width={50} height={24} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  bottomRow: {
    alignItems: "center",
    borderColor: "#334155",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    paddingTop: 12,
  },
  container: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  middleLeft: {
    alignItems: "flex-start",
  },
  middleRight: {
    alignItems: "flex-end",
  },
  middleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  topLeft: {
    alignItems: "center",
    flexDirection: "row",
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
});
