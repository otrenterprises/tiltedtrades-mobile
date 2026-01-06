import React from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MonthlyCalendar } from "@/components/calendar";
import { useFilteredAllTrades } from "@/hooks";
import { useCalendarData } from "@/hooks/useCalendarData";
import type { CalendarStackParamList } from "@/navigation/MainNavigator";

type CalendarScreenNavigationProp = NativeStackNavigationProp<CalendarStackParamList, "Calendar">;

export function CalendarScreen(): React.JSX.Element {
  const navigation = useNavigation<CalendarScreenNavigationProp>();
  const { data, isLoading, error } = useFilteredAllTrades({
    method: "perPosition",
  });
  const { tradesByDate, getDayStats } = useCalendarData(data?.trades);

  const handleDayPress = (date: string) => {
    navigation.navigate("DayDetail", { date });
  };

  const renderContent = () => {
    if (isLoading) {
      return <ActivityIndicator size="large" color="#F8FAFC" style={styles.centered} />;
    }

    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Error loading trades.</Text>
          <Text style={styles.errorText}>{error.message}</Text>
        </View>
      );
    }

    return (
      <MonthlyCalendar
        tradesByDate={tradesByDate}
        getDayStats={getDayStats}
        onDayPress={handleDayPress}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
      </View>
      <View style={styles.content}>{renderContent()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#0F172A",
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  errorText: {
    color: "#F87171",
    fontSize: 16,
    textAlign: "center",
  },
  header: {
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "700",
  },
});

export default CalendarScreen;
