/**
 * OfflineBanner Component
 * Displays a banner when the device is offline
 * TiltedTrades Mobile
 */

import React, { memo, useEffect } from "react";
import { Text, StyleSheet } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WifiOff } from "lucide-react-native";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

const theme = {
  caution: "#F59E0B",
  cautionBg: "rgba(245, 158, 11, 0.15)",
  textPrimary: "#F8FAFC",
};

/**
 * A banner that slides down from the top of the screen when the device is offline.
 * Uses useNetworkStatus to track connectivity and react-native-reanimated for animations.
 */
export const OfflineBanner = memo(function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const { top } = useSafeAreaInsets();
  const translateY = useSharedValue(-100);

  useEffect(() => {
    // Show banner when offline, hide when online
    // Start hidden until we know the network state
    translateY.value = withTiming(isOffline ? 0 : -100, {
      duration: 300,
    });
  }, [isOffline, translateY]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Animated.View style={[styles.container, { paddingTop: top + 8 }, animatedStyle]}>
      <WifiOff color={theme.caution} size={18} />
      <Text style={styles.text}>You are offline</Text>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: theme.cautionBg,
    borderBottomColor: theme.caution,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    left: 0,
    paddingHorizontal: 16,
    paddingVertical: 8,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1000,
  },
  text: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: "500",
  },
});
