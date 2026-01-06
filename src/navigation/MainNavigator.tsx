import React from "react";
import { createBottomTabNavigator, BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { TabBar } from "@/navigation/TabBar";
import { DashboardScreen } from "@/screens/dashboard/DashboardScreen";
import { TradeLogScreen } from "@/screens/trades/TradeLogScreen";
import { PositionDetailsScreen } from "@/screens/positions/PositionDetailsScreen";
import { CalendarScreen } from "@/screens/calendar/CalendarScreen";
import DayDetailScreen from "@/screens/calendar/DayDetailScreen";
import { JournalListScreen } from "@/screens/journal/JournalListScreen";
import { JournalEditorScreen } from "@/screens/journal/JournalEditorScreen";
import { MoreScreen } from "@/screens/more/MoreScreen";
import { SettingsScreen } from "@/screens/settings/SettingsScreen";
import { BalanceScreen } from "@/screens/balance/BalanceScreen";
import { AnalyticsScreen } from "@/screens/analytics/AnalyticsScreen";

// Theme colors
const COLORS = {
  background: "#0F172A",
  backgroundSecondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  border: "#334155",
};

// Type definitions
export type DashboardStackParamList = {
  Dashboard: undefined;
};

export type TradesStackParamList = {
  TradeLog: undefined;
  PositionDetails: { positionId: string; tradeId?: string };
};

export type CalendarStackParamList = {
  Calendar: undefined;
  DayDetail: { date: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalEditor: { journalId?: string; tradeId?: string };
};

export type MoreStackParamList = {
  More: undefined;
  Settings: undefined;
  Balance: undefined;
  Analytics: undefined;
};

export type MainTabParamList = {
  DashboardTab: undefined;
  TradesTab: undefined;
  CalendarTab: undefined;
  JournalTab: undefined;
  MoreTab: undefined;
};

// Create navigators
const Tab = createBottomTabNavigator<MainTabParamList>();
const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();
const TradesStack = createNativeStackNavigator<TradesStackParamList>();
const CalendarStack = createNativeStackNavigator<CalendarStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();

const commonStackOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: COLORS.background },
};

const headerOptions = {
  headerStyle: { backgroundColor: COLORS.backgroundSecondary },
  headerTintColor: COLORS.textPrimary,
  headerTitleStyle: { fontWeight: "600" as const },
};

function DashboardStackNavigator(): React.JSX.Element {
  return (
    <DashboardStack.Navigator screenOptions={commonStackOptions}>
      <DashboardStack.Screen name="Dashboard" component={DashboardScreen} />
    </DashboardStack.Navigator>
  );
}

function TradesStackNavigator(): React.JSX.Element {
  return (
    <TradesStack.Navigator screenOptions={commonStackOptions}>
      <TradesStack.Screen name="TradeLog" component={TradeLogScreen} />
      <TradesStack.Screen
        name="PositionDetails"
        component={PositionDetailsScreen}
        options={{
          headerShown: true,
          ...headerOptions,
          title: "Position Details",
        }}
      />
    </TradesStack.Navigator>
  );
}

function CalendarStackNavigator(): React.JSX.Element {
  return (
    <CalendarStack.Navigator
      screenOptions={{
        ...commonStackOptions,
        ...headerOptions, // Apply common header styles
      }}
    >
      <CalendarStack.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ headerShown: false }}
      />
      <CalendarStack.Screen
        name="DayDetail"
        component={DayDetailScreen}
        options={{ headerShown: true }} // Title is set in the component
      />
    </CalendarStack.Navigator>
  );
}

function JournalStackNavigator(): React.JSX.Element {
  return (
    <JournalStack.Navigator screenOptions={commonStackOptions}>
      <JournalStack.Screen name="JournalList" component={JournalListScreen} />
      <JournalStack.Screen
        name="JournalEditor"
        component={JournalEditorScreen}
        options={{
          headerShown: true,
          ...headerOptions,
          title: "Journal Entry",
        }}
      />
    </JournalStack.Navigator>
  );
}

function MoreStackNavigator(): React.JSX.Element {
  return (
    <MoreStack.Navigator screenOptions={commonStackOptions}>
      <MoreStack.Screen name="More" component={MoreScreen} />
      <MoreStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerShown: true, ...headerOptions, title: "Settings" }}
      />
      <MoreStack.Screen
        name="Balance"
        component={BalanceScreen}
        options={{ headerShown: true, ...headerOptions, title: "Balance" }}
      />
      <MoreStack.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ headerShown: true, ...headerOptions, title: "Analytics" }}
      />
    </MoreStack.Navigator>
  );
}

export function MainNavigator(): React.JSX.Element {
  return (
    <Tab.Navigator
      initialRouteName="DashboardTab"
      tabBar={(props: BottomTabBarProps) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStackNavigator} />
      <Tab.Screen name="TradesTab" component={TradesStackNavigator} />
      <Tab.Screen name="CalendarTab" component={CalendarStackNavigator} />
      <Tab.Screen name="JournalTab" component={JournalStackNavigator} />
      <Tab.Screen name="MoreTab" component={MoreStackNavigator} />
    </Tab.Navigator>
  );
}

export default MainNavigator;