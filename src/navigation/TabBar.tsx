import React from "react";
import { View, Pressable, StyleSheet, Dimensions } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { LayoutDashboard, List, Calendar, BookOpen, MoreHorizontal } from "lucide-react-native";
import { useHaptics } from "@/hooks/useHaptics";

// Theme colors
const COLORS = {
  background: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  border: "#334155",
};

const { width } = Dimensions.get("window");

const iconMap: Record<string, (props: { color: string; size: number }) => React.JSX.Element> = {
  DashboardTab: (props) => <LayoutDashboard {...props} />,
  TradesTab: (props) => <List {...props} />,
  CalendarTab: (props) => <Calendar {...props} />,
  JournalTab: (props) => <BookOpen {...props} />,
  MoreTab: (props) => <MoreHorizontal {...props} />,
};

// Separate component for animated tab item to properly use hooks
interface TabItemProps {
  route: { key: string; name: string; params?: object };
  descriptor: { options: { tabBarAccessibilityLabel?: string; tabBarTestID?: string } };
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

const TabItem = ({ route, descriptor, isFocused, onPress, onLongPress }: TabItemProps) => {
  const scale = useSharedValue(isFocused ? 1.1 : 1);

  React.useEffect(() => {
    scale.value = withSpring(isFocused ? 1.1 : 1);
  }, [isFocused, scale]);

  const iconAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const IconComponent = iconMap[route.name];
  const { options } = descriptor;

  return (
    <Pressable
      key={route.key}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      testID={options.tabBarTestID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabItem}
    >
      <Animated.View style={iconAnimatedStyle}>
        {IconComponent && (
          <IconComponent color={isFocused ? COLORS.accent : COLORS.textSecondary} size={24} />
        )}
      </Animated.View>
    </Pressable>
  );
};

const TabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { bottom } = useSafeAreaInsets();
  const haptics = useHaptics();
  const { routes, index: activeIndex } = state;
  const tabWidth = width / routes.length;
  const indicatorPosition = useSharedValue(activeIndex * tabWidth);

  React.useEffect(() => {
    indicatorPosition.value = withSpring(activeIndex * tabWidth, {
      damping: 15,
      stiffness: 120,
    });
  }, [activeIndex, tabWidth, indicatorPosition]);

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: indicatorPosition.value }],
    };
  });

  return (
    <View style={[styles.tabBarContainer, { height: 60 + bottom, paddingBottom: bottom }]}>
      <Animated.View style={[styles.indicator, { width: tabWidth }, indicatorStyle]} />
      {routes.map((route, index) => {
        const isFocused = activeIndex === index;

        const onPress = () => {
          haptics.selection();
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <TabItem
            key={route.key}
            route={route}
            descriptor={descriptors[route.key]}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  indicator: {
    position: "absolute",
    top: 0,
    height: 2,
    backgroundColor: COLORS.accent,
  },
});

export { TabBar };
export default TabBar;
