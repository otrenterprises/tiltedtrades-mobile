import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isToday as isTodayDate,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import DayCell from "./DayCell";
import type { Trade } from "@/types/api/trade.types";
import type { DayStats } from "@/hooks/useCalendarData";

interface MonthlyCalendarProps {
  tradesByDate: Map<string, Trade[]>;
  getDayStats: (date: string) => DayStats | null;
  onDayPress: (date: string) => void;
  currentMonth?: Date;
  onMonthChange?: (date: Date) => void;
}

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  getDayStats,
  onDayPress,
  currentMonth = new Date(),
  onMonthChange,
}) => {
  const [month, setMonth] = React.useState(startOfMonth(currentMonth));

  const handlePrevMonth = () => {
    const newMonth = subMonths(month, 1);
    setMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const handleNextMonth = () => {
    const newMonth = addMonths(month, 1);
    setMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const days = React.useMemo(() => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = [];
    let day = startDate;
    while (day <= endDate) {
      calendarDays.push(day);
      day = addDays(day, 1);
    }
    // ensure 6 weeks
    while (calendarDays.length < 42) {
      calendarDays.push(addDays(calendarDays[calendarDays.length - 1], 1));
    }
    return calendarDays;
  }, [month]);

  const renderDay = ({ item }: { item: Date }) => {
    const dateStr = format(item, "yyyy-MM-dd");
    const stats = getDayStats(dateStr);
    return (
      <DayCell
        date={item}
        isCurrentMonth={isSameMonth(item, month)}
        isToday={isTodayDate(item)}
        pl={stats?.pl ?? null}
        onPress={onDayPress}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePrevMonth}>
          <ChevronLeft color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={styles.headerText}>{format(month, "MMMM yyyy")}</Text>
        <TouchableOpacity onPress={handleNextMonth}>
          <ChevronRight color="#F8FAFC" />
        </TouchableOpacity>
      </View>
      <View style={styles.weekDaysContainer}>
        {weekDays.map((day) => (
          <Text key={day} style={styles.weekDayText}>
            {day}
          </Text>
        ))}
      </View>
      <FlatList
        data={days}
        renderItem={renderDay}
        keyExtractor={(item) => item.toISOString()}
        numColumns={7}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0F172A",
    borderRadius: 10,
    padding: 10,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerText: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "bold",
  },
  weekDayText: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    width: "14.28%",
  },
  weekDaysContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 5,
  },
});

export { MonthlyCalendar };
