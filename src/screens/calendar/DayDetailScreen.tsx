import React, { useMemo, useLayoutEffect } from "react";
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, FlatList } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { format, parseISO } from "date-fns";

import { CalendarStackParamList } from "@/navigation/MainNavigator";
import { useFilteredAllTrades } from "@/hooks";
import type { Trade } from "@/types/api/trade.types";
import { useCalendarData, DayStats } from "@/hooks/useCalendarData";
import { MobileTradeCard } from "@/components/trades/MobileTradeCard";
import { MetricCard } from "@/components/common/MetricCard";

// Currency formatter utility
function formatCurrency(value: number): string {
  if (typeof value !== "number") return "$0.00";
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}

type DayDetailScreenProps = NativeStackScreenProps<CalendarStackParamList, "DayDetail">;

const DayDetailScreen: React.FC = () => {
  const route = useRoute<DayDetailScreenProps["route"]>();
  const navigation = useNavigation<NativeStackNavigationProp<CalendarStackParamList>>();
  const { date } = route.params;

  const { data, isLoading, error } = useFilteredAllTrades({
    method: "perPosition",
  });
  const { getDayStats } = useCalendarData(data?.trades);

  // The date from react-native-calendars is a string 'YYYY-MM-DD'.
  // We need to parse it correctly, avoiding timezone shifts.
  const parsedDate = useMemo(() => parseISO(date), [date]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: format(parsedDate, "eeee, MMMM d, yyyy"),
      headerBackTitleVisible: false,
    });
  }, [navigation, parsedDate]);

  const tradesForDay = useMemo(() => {
    if (!data?.trades) return [];
    return data.trades.filter((trade: Trade) => {
      // Use tradingDay for filtering, as it's the canonical day the trade is recorded
      return trade.tradingDay === date;
    });
  }, [data?.trades, date]);

  const dayStats: DayStats | null = useMemo(() => {
    return getDayStats(date);
  }, [getDayStats, date]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#F8FAFC" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Error loading trades.</Text>
        <Text style={styles.errorText}>{error.message}</Text>
      </View>
    );
  }

  if (tradesForDay.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.center]}>
          <Text style={styles.primaryText}>No trades for this day.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderTrade = ({ item }: { item: Trade }) => (
    <MobileTradeCard
      trade={{
        ...item,
        side: item.side === "long" ? "Long" : "Short",
        plPercent: item.plPercent ?? 0,
        duration: item.duration ?? 0,
      }}
      onPress={() => {
        // Navigation to trade details would be handled here
        // For now, just log the trade id
        console.log("Trade pressed:", item.id);
      }}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tradesForDay}
        keyExtractor={(item) => item.id}
        renderItem={renderTrade}
        ListHeaderComponent={
          dayStats ? (
            <View style={styles.summaryContainer}>
              <MetricCard
                title="Total P&L"
                value={formatCurrency(dayStats.pl)}
                color={dayStats.pl >= 0 ? "profit" : "loss"}
              />
              <View style={styles.row}>
                <MetricCard title="Trades" value={dayStats.tradeCount} color="neutral" />
                <MetricCard
                  title="Win Rate"
                  value={`${dayStats.winRate.toFixed(0)}%`}
                  color="neutral"
                />
              </View>
              <MetricCard
                title="Commissions"
                value={formatCurrency(dayStats.commissions)}
                color="caution"
              />
            </View>
          ) : null
        }
        contentContainerStyle={styles.listContentContainer}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#0F172A",
    flex: 1,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 16,
    textAlign: "center",
  },
  listContentContainer: {
    padding: 16,
  },
  primaryText: {
    color: "#F8FAFC",
    fontSize: 18,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  summaryContainer: {
    gap: 12,
    marginBottom: 24,
  },
});

export default DayDetailScreen;
