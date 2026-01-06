import { useCallback } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export interface HapticMethods {
  impactLight: () => void;
  impactMedium: () => void;
  impactHeavy: () => void;
  selection: () => void;
  notificationSuccess: () => void;
  notificationWarning: () => void;
  notificationError: () => void;
}

/**
 * Custom hook for haptic feedback using expo-haptics.
 * Provides various haptic feedback methods for a premium feel.
 * Automatically handles platform compatibility (haptics only work on iOS/Android).
 */
export const useHaptics = (): HapticMethods => {
  // Haptics are only available on native platforms
  const isNative = Platform.OS === "ios" || Platform.OS === "android";

  const triggerHaptic = useCallback(
    (action: () => Promise<void>) => {
      if (isNative) {
        action().catch(() => {
          // Silently fail if haptics not available
        });
      }
    },
    [isNative],
  );

  const impactLight = useCallback(() => {
    triggerHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  }, [triggerHaptic]);

  const impactMedium = useCallback(() => {
    triggerHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  }, [triggerHaptic]);

  const impactHeavy = useCallback(() => {
    triggerHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
  }, [triggerHaptic]);

  const selection = useCallback(() => {
    triggerHaptic(() => Haptics.selectionAsync());
  }, [triggerHaptic]);

  const notificationSuccess = useCallback(() => {
    triggerHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }, [triggerHaptic]);

  const notificationWarning = useCallback(() => {
    triggerHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  }, [triggerHaptic]);

  const notificationError = useCallback(() => {
    triggerHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  }, [triggerHaptic]);

  return {
    impactLight,
    impactMedium,
    impactHeavy,
    selection,
    notificationSuccess,
    notificationWarning,
    notificationError,
  };
};
