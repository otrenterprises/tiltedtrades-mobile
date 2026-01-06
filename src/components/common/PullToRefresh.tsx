import React from "react";
import {
  ScrollView,
  FlatList,
  RefreshControl,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Platform,
} from "react-native";
import { useHaptics } from "@/hooks/useHaptics";

// Theme colors from the requirements
const theme = {
  primary: "#0F172A",
  accent: "#3B82F6",
  text: "#F8FAFC",
};

interface PullToRefreshProps {
  /** Whether the view should be indicating a refresh */
  refreshing: boolean;
  /** Function to call when a refresh is triggered */
  onRefresh: () => void;
  /** The content to be rendered inside the scrollable view */
  children?: React.ReactNode;
  /** Set to true to use FlatList instead of ScrollView */
  useFlatList?: boolean;
  /** Data for the FlatList (required if useFlatList is true) */
  data?: any[];
  /** Render item function for the FlatList (required if useFlatList is true) */
  renderItem?: (info: { item: any; index: number }) => React.ReactElement | null;
  /** Style for the content container */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Allows passing additional props to ScrollView or FlatList */
  [key: string]: any;
}

/**
 * A custom pull-to-refresh component that provides haptic feedback and a themed spinner.
 * It wraps either a ScrollView or a FlatList.
 *
 * NOTE: The request for a custom `react-native-reanimated` spinner is not implemented,
 * as it's not possible to render a custom component within the native `RefreshControl`.
 * A fully custom JS-based pull-to-refresh implementation would be required,
 * which is significantly more complex and outside the scope of this component.
 * Instead, the native spinner is styled with the provided theme colors.
 */
export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  refreshing,
  onRefresh,
  children,
  useFlatList = false,
  data,
  renderItem,
  contentContainerStyle,
  ...rest
}) => {
  const { notificationSuccess } = useHaptics();

  const handleRefresh = React.useCallback(() => {
    onRefresh();
    notificationSuccess();
  }, [onRefresh, notificationSuccess]);

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={handleRefresh}
      // Style the spinner color
      tintColor={Platform.OS === "ios" ? theme.accent : undefined}
      colors={Platform.OS === "android" ? [theme.accent] : undefined}
      progressBackgroundColor={Platform.OS === "android" ? theme.primary : undefined}
    />
  );

  if (useFlatList) {
    if (!data || !renderItem) {
      throw new Error("The `data` and `renderItem` props are required when `useFlatList` is true.");
    }
    return (
      <FlatList
        data={data}
        renderItem={renderItem}
        refreshControl={refreshControl}
        contentContainerStyle={[styles.container, contentContainerStyle]}
        {...rest}
      />
    );
  }

  return (
    <ScrollView
      refreshControl={refreshControl}
      contentContainerStyle={[styles.container, contentContainerStyle]}
      {...rest}
    >
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
});

export default PullToRefresh;
