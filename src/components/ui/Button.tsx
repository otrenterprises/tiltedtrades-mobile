import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from "react-native";
import { useHaptics } from "@/hooks/useHaptics";

const colors = {
  primary: "#0F172A",
  secondary: "#1E293B",
  tertiary: "#334155",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  accent: "#3B82F6",
  accentHover: "#2563EB",
  error: "#EF4444",
  transparent: "transparent",
};

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "toggle";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isActive?: boolean;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  /** Enable haptic feedback on press. Defaults to true. */
  hapticEnabled?: boolean;
  /** Type of haptic feedback. Defaults to 'light'. */
  hapticType?: "light" | "medium" | "heavy" | "selection";
}

const getVariantStyles = (
  variant: ButtonVariant,
  isActive: boolean,
  pressed: boolean,
): { container: ViewStyle; text: TextStyle } => {
  switch (variant) {
    case "primary":
      return {
        container: {
          backgroundColor: pressed ? colors.accentHover : colors.accent,
        },
        text: { color: colors.textPrimary },
      };
    case "secondary":
      return {
        container: {
          backgroundColor: pressed ? colors.tertiary : colors.secondary,
          borderWidth: 1,
          borderColor: colors.tertiary,
        },
        text: { color: colors.textPrimary },
      };
    case "ghost":
      return {
        container: {
          backgroundColor: pressed ? colors.tertiary : colors.transparent,
        },
        text: { color: colors.textSecondary },
      };
    case "danger":
      return {
        container: { backgroundColor: pressed ? "#DC2626" : colors.error },
        text: { color: colors.textPrimary },
      };
    case "toggle":
      return {
        container: {
          backgroundColor: isActive
            ? colors.accent
            : pressed
              ? colors.accentHover
              : colors.transparent,
        },
        text: { color: colors.textPrimary },
      };
    default:
      return { container: {}, text: {} };
  }
};

const getSizeStyles = (size: ButtonSize): { container: ViewStyle; text: TextStyle } => {
  switch (size) {
    case "sm":
      return {
        container: { paddingHorizontal: 12, paddingVertical: 6 },
        text: { fontSize: 12 },
      };
    case "md":
      return {
        container: { paddingHorizontal: 16, paddingVertical: 8 },
        text: { fontSize: 14 },
      };
    case "lg":
      return {
        container: { paddingHorizontal: 24, paddingVertical: 12 },
        text: { fontSize: 16 },
      };
    default:
      return { container: {}, text: {} };
  }
};

export function Button({
  variant = "primary",
  size = "md",
  isActive = false,
  loading = false,
  disabled = false,
  onPress,
  children,
  style,
  textStyle,
  hapticEnabled = true,
  hapticType = "light",
}: ButtonProps): React.JSX.Element {
  const haptics = useHaptics();
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (hapticEnabled && !isDisabled) {
      switch (hapticType) {
        case "light":
          haptics.impactLight();
          break;
        case "medium":
          haptics.impactMedium();
          break;
        case "heavy":
          haptics.impactHeavy();
          break;
        case "selection":
          haptics.selection();
          break;
      }
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => {
        const variantStyles = getVariantStyles(variant, isActive, pressed);
        const sizeStyles = getSizeStyles(size);
        return [
          styles.base,
          variantStyles.container,
          sizeStyles.container,
          isDisabled && styles.disabled,
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const variantStyles = getVariantStyles(variant, isActive, pressed);
        const sizeStyles = getSizeStyles(size);
        return loading ? (
          <ActivityIndicator size="small" color={variantStyles.text.color} />
        ) : typeof children === "string" ? (
          <Text style={[styles.text, variantStyles.text, sizeStyles.text, textStyle]}>
            {children}
          </Text>
        ) : (
          children
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
  },
  disabled: { opacity: 0.5 },
  text: { fontWeight: "500" },
});

export default Button;
