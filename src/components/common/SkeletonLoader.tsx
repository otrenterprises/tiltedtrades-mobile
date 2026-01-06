/**
 * @description A skeleton loader component for displaying placeholder content while data is loading.
 * It features a subtle pulse animation to indicate activity.
 */
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, ViewStyle } from "react-native";

interface SkeletonLoaderProps {
  /** The width of the skeleton loader. Can be a number or a string (e.g., '100%'). */
  width: number | string;
  /** The height of the skeleton loader. */
  height: number | string;
  /** The border radius of the skeleton loader. Defaults to 4. */
  borderRadius?: number;
  /** Optional custom styles to apply to the skeleton loader. */
  style?: ViewStyle;
}

const SkeletonLoaderComponent: React.FC<SkeletonLoaderProps> = ({
  width,
  height,
  borderRadius = 4,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const viewStyle = [styles.skeleton, { width, height, borderRadius }, style, { opacity }];

  return <Animated.View style={viewStyle as any} />;
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: "#334155", // neutralBorder
  },
});

export const SkeletonLoader = React.memo(SkeletonLoaderComponent);
