import React from "react";
import { FlatList, FlatListProps, RefreshControl, StyleSheet } from "react-native";

// TiltedTrades theme colors
const theme = {
  background: "#0F172A",
  accent: "#3B82F6",
};

/**
 * Props for the OptimizedFlatList component.
 * It accepts all props that the standard React Native FlatList does,
 * plus optional performance configuration overrides.
 */
export interface OptimizedFlatListProps<T> extends FlatListProps<T> {
  /** Override default windowSize (default: 5) */
  windowSize?: number;
  /** Override default maxToRenderPerBatch (default: 10) */
  maxToRenderPerBatch?: number;
  /** Override default initialNumToRender (default: 10) */
  initialNumToRender?: number;
  /** Override removeClippedSubviews (default: true) */
  removeClippedSubviews?: boolean;
}

/**
 * An optimized wrapper around the React Native FlatList component.
 *
 * Features:
 * - Generic typing for list items.
 * - Pre-configured with performance best practices (`windowSize`, `maxToRenderPerBatch`, `removeClippedSubviews`).
 * - Built-in, themed pull-to-refresh functionality. Simply provide `onRefresh` and `refreshing` props.
 * - Supports an optional `getItemLayout` prop for lists with fixed-height items to further improve performance.
 * - Styled with the TiltedTrades theme.
 *
 * @param props The props for the component, same as React Native's FlatList.
 */
export function OptimizedFlatList<T>({
  style,
  windowSize = 5,
  maxToRenderPerBatch = 10,
  initialNumToRender = 10,
  removeClippedSubviews = true,
  ...props
}: OptimizedFlatListProps<T>) {
  // Destructure pull-to-refresh props to avoid passing them directly to FlatList
  // when we are providing our own `refreshControl` element. This avoids a RN warning.
  const { onRefresh, refreshing, ...restProps } = props;

  // Conditionally create a themed RefreshControl if onRefresh and refreshing are provided.
  const refreshControl =
    onRefresh && typeof refreshing === "boolean" ? (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        tintColor={theme.accent} // For iOS
        colors={[theme.accent]} // For Android
        progressBackgroundColor={theme.background} // For Android
      />
    ) : undefined;

  return (
    <FlatList<T>
      // Pass all other props down to the FlatList
      {...restProps}
      // Apply default styling and allow for overrides from the style prop
      style={[styles.container, style]}
      // Performance-enhancing props (configurable with defaults)
      windowSize={windowSize}
      maxToRenderPerBatch={maxToRenderPerBatch}
      initialNumToRender={initialNumToRender}
      removeClippedSubviews={removeClippedSubviews}
      // Use our built-in, themed refresh control
      refreshControl={refreshControl}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.background,
  },
});

export default OptimizedFlatList;
