import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFilteredAllTrades } from "@/hooks";
import { WinLossDistribution } from "@/components/charts/WinLossDistribution";
import { SymbolPerformance, SymbolData } from "@/components/charts/SymbolPerformance";
import { MetricCard } from "@/components/common/MetricCard";
import { useQueryClient } from "@tanstack/react-query";
import {
  DollarSign,
  Target,
  TrendingUp,
  Activity,
  BarChart3,
  PieChart,
  HelpCircle,
} from "lucide-react-native";

const THEME = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  profit: "#10B981",
  loss: "#EF4444",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
};

const { width } = Dimensions.get("window");

const formatCurrency = (value: number) => {
  const isNegative = value < 0;
  return `${isNegative ? "-" : ""}$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatPercentage = (value: number) => {
  if (!isFinite(value) || isNaN(value)) {
    return "0.00%";
  }
  return `${(value * 100).toFixed(2)}%`;
};

const AnalyticsScreen = () => {
  const { data, isLoading, refetch } = useFilteredAllTrades();
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["trades"] });
    await refetch();
    setRefreshing(false);
  }, [queryClient, refetch]);

  const metrics = useMemo(() => {
    const trades = data?.trades ?? [];
    if (trades.length === 0) {
      return {
        totalPnl: 0,
        winCount: 0,
        lossCount: 0,
        totalTrades: 0,
        winRate: 0,
        grossProfit: 0,
        grossLoss: 0,
        profitFactor: 0,
        averagePnl: 0,
        averageWin: 0,
        averageLoss: 0,
        largestWin: 0,
        largestLoss: 0,
        symbolPerformance: [],
        dailyPerformance: {},
        bestTradingDay: { day: "N/A", pnl: 0 },
        worstTradingDay: { day: "N/A", pnl: 0 },
      };
    }

    const totalTrades = trades.length;
    const totalPnl = trades.reduce((sum, trade) => sum + trade.pl, 0);
    const winCount = trades.filter((t) => t.pl > 0).length;
    const lossCount = trades.filter((t) => t.pl < 0).length;
    const winRate = totalTrades > 0 ? winCount / totalTrades : 0;

    const grossProfit = trades.filter((t) => t.pl > 0).reduce((sum, t) => sum + t.pl, 0);
    const grossLoss = Math.abs(trades.filter((t) => t.pl < 0).reduce((sum, t) => sum + t.pl, 0));

    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : Infinity;
    const averagePnl = totalTrades > 0 ? totalPnl / totalTrades : 0;

    const averageWin = winCount > 0 ? grossProfit / winCount : 0;
    const averageLoss = lossCount > 0 ? grossLoss / lossCount : 0;

    const largestWin = Math.max(0, ...trades.map((t) => t.pl));
    const largestLoss = Math.min(0, ...trades.map((t) => t.pl));

    const symbolPerformance = trades.reduce<Record<string, { pnl: number; trades: number }>>(
      (acc, trade) => {
        if (!acc[trade.symbol]) {
          acc[trade.symbol] = { pnl: 0, trades: 0 };
        }
        acc[trade.symbol].pnl += trade.pl;
        acc[trade.symbol].trades += 1;
        return acc;
      },
      {},
    );

    const symbolPerformanceData: SymbolData[] = Object.entries(symbolPerformance)
      .map(([symbol, data]) => ({
        symbol,
        pnl: data.pnl,
        tradeCount: data.trades,
      }))
      .sort((a, b) => b.pnl - a.pnl);

    const dailyPerformance = trades.reduce<Record<string, number>>((acc, trade) => {
      const day = trade.tradingDay;
      if (!acc[day]) acc[day] = 0;
      acc[day] += trade.pl;
      return acc;
    }, {});

    let bestTradingDay = { day: "N/A", pnl: 0 };
    let worstTradingDay = { day: "N/A", pnl: 0 };

    if (Object.keys(dailyPerformance).length > 0) {
      const dailyEntries = Object.entries(dailyPerformance);
      const [bestDay, bestPnl] = dailyEntries.reduce(
        (max, entry) => (entry[1] > max[1] ? entry : max),
        dailyEntries[0],
      );
      const [worstDay, worstPnl] = dailyEntries.reduce(
        (min, entry) => (entry[1] < min[1] ? entry : min),
        dailyEntries[0],
      );
      bestTradingDay = { day: bestDay, pnl: bestPnl };
      worstTradingDay = { day: worstDay, pnl: worstPnl };
    }

    return {
      totalPnl,
      winCount,
      lossCount,
      totalTrades,
      winRate,
      profitFactor,
      averagePnl,
      averageWin,
      averageLoss,
      largestWin,
      largestLoss,
      symbolPerformance: symbolPerformanceData,
      bestTradingDay,
      worstTradingDay,
    };
  }, [data]);

  if (isLoading && !refreshing) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={THEME.accent} />
        <Text style={styles.loadingText}>Loading Analytics...</Text>
      </View>
    );
  }

  const hasTrades = (data?.trades?.length ?? 0) > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.accent} />
        }
      >
        {!hasTrades ? (
          <View style={styles.centeredContainer}>
            <HelpCircle size={48} color={THEME.textSecondary} />
            <Text style={styles.emptyText}>No trading data available.</Text>
            <Text style={styles.emptySubText}>Upload trades to see your analytics.</Text>
          </View>
        ) : (
          <>
            {/* Key Metrics */}
            <View style={styles.mainMetricsGrid}>
              <View style={styles.mainMetric}>
                <MetricCard
                  title="Total P&L"
                  value={formatCurrency(metrics.totalPnl)}
                  color={metrics.totalPnl >= 0 ? "profit" : "loss"}
                  icon={
                    <DollarSign
                      size={24}
                      color={metrics.totalPnl >= 0 ? THEME.profit : THEME.loss}
                    />
                  }
                />
              </View>
              <View style={styles.mainMetric}>
                <MetricCard
                  title="Win Rate"
                  value={formatPercentage(metrics.winRate)}
                  color="accent"
                  icon={<Target size={24} color={THEME.accent} />}
                />
              </View>
              <View style={styles.mainMetric}>
                <MetricCard
                  title="Profit Factor"
                  value={
                    isFinite(metrics.profitFactor) ? metrics.profitFactor.toFixed(2) : "Infinite"
                  }
                  color="premium"
                  icon={<TrendingUp size={24} color={THEME.accent} />}
                />
              </View>
              <View style={styles.mainMetric}>
                <MetricCard
                  title="Expectancy"
                  value={formatCurrency(metrics.averagePnl)}
                  color={metrics.averagePnl >= 0 ? "profit" : "loss"}
                  icon={
                    <Activity
                      size={24}
                      color={metrics.averagePnl >= 0 ? THEME.profit : THEME.loss}
                    />
                  }
                />
              </View>
            </View>

            {/* Win/Loss Distribution */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <PieChart size={18} color={THEME.textSecondary} />
                <Text style={styles.sectionTitle}>Win / Loss Distribution</Text>
              </View>
              <WinLossDistribution winCount={metrics.winCount} lossCount={metrics.lossCount} />
            </View>

            {/* P&L By Symbol */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <BarChart3 size={18} color={THEME.textSecondary} />
                <Text style={styles.sectionTitle}>P&L By Symbol</Text>
              </View>
              <SymbolPerformance data={metrics.symbolPerformance} />
            </View>

            {/* Trading Statistics */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <BarChart3 size={18} color={THEME.textSecondary} />
                <Text style={styles.sectionTitle}>Trading Statistics</Text>
              </View>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Total Trades"
                    value={metrics.totalTrades.toString()}
                    color="neutral"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Winning Trades"
                    value={metrics.winCount.toString()}
                    color="profit"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Losing Trades"
                    value={metrics.lossCount.toString()}
                    color="loss"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Average Win"
                    value={formatCurrency(metrics.averageWin)}
                    color="profit"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Average Loss"
                    value={formatCurrency(metrics.averageLoss * -1)}
                    color="loss"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Largest Win"
                    value={formatCurrency(metrics.largestWin)}
                    color="profit"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Largest Loss"
                    value={formatCurrency(metrics.largestLoss)}
                    color="loss"
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Best Day"
                    value={formatCurrency(metrics.bestTradingDay.pnl)}
                    color="profit"
                    subtitle={metrics.bestTradingDay.day}
                  />
                </View>
                <View style={styles.statItem}>
                  <MetricCard
                    title="Worst Day"
                    value={formatCurrency(metrics.worstTradingDay.pnl)}
                    color="loss"
                    subtitle={metrics.worstTradingDay.day}
                  />
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centeredContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minHeight: 500,
    paddingVertical: 50,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  emptySubText: {
    color: THEME.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  emptyText: {
    color: THEME.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  loadingText: {
    color: THEME.textSecondary,
    fontSize: 16,
    marginTop: 10,
  },
  mainMetric: {
    width: (width - 48) / 2, // 16 padding on each side, 16 gap
    height: 120, // Taller cards for main metrics
    marginBottom: 16,
  },
  mainMetricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
    marginTop: 16,
  },
  safeArea: {
    backgroundColor: THEME.primary,
    flex: 1,
  },
  section: {
    backgroundColor: THEME.secondary,
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 16,
  },
  sectionTitle: {
    color: THEME.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
  statItem: {
    marginBottom: 12,
    paddingHorizontal: 6,
    width: "50%",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
});

export { AnalyticsScreen };

export default AnalyticsScreen;
