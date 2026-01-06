/**
 * Dashboard Screen - Displays key trading metrics and performance summary
 *
 * Performance optimizations:
 * - useMemo for expensive calculations and derived data
 * - React.memo wrapped child components
 * - Stable icon component references
 */

import React, { useMemo, memo } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DollarSign, Target, TrendingUp, Activity } from "lucide-react-native";

import { MetricCard } from "@/components/common/MetricCard";
import { useStats, useAllTrades } from "@/hooks/useTrades";

// Helper functions (as requested to be inline)
const formatCurrency = (value: number | undefined | null) => {
  if (value === undefined || value === null) return "$0.00";
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatPercentage = (value: number | undefined | null) => {
  if (value === undefined || value === null) return "0.00%";
  return `${(value * 100).toFixed(2)}%`;
};

const THEME = {
  background: "#0F172A",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  profit: "#10B981",
  loss: "#EF4444",
  accent: "#3B82F6",
  premium: "#8B5CF6",
  neutral: "#94A3B8",
};

/**
 * Memoized metric row component for performance summary section
 */
const MemoizedMetricRow = memo(function MemoizedMetricRow({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: "profit" | "loss" | "neutral";
}) {
  return <MetricCard title={title} value={value} color={color} />;
});

export function DashboardScreen(): React.JSX.Element {
  const {
    data: stats,
    isLoading: isLoadingStats,
    isError: isErrorStats,
    error: statsError,
  } = useStats({});
  const { data: allTradesData, isLoading: isLoadingAllTrades } = useAllTrades();

  const isLoading = isLoadingStats || isLoadingAllTrades;

  // Memoize expensive calculations - only recompute when stats change
  const memoizedMetrics = useMemo(() => {
    if (!stats) return null;

    return {
      netPL: formatCurrency(stats.totalPL),
      netPLColor: stats.totalPL >= 0 ? ("profit" as const) : ("loss" as const),
      winRate: formatPercentage(stats.winRate),
      profitFactor: stats.profitFactor?.toFixed(2) ?? "0.00",
      expectancy: formatCurrency(stats.expectancy),
      expectancyColor: stats.expectancy >= 0 ? ("profit" as const) : ("loss" as const),
      averageWin: formatCurrency(stats.averageWin),
      averageLoss: formatCurrency(stats.averageLoss),
      totalTrades: stats.totalTrades?.toString() ?? "0",
    };
  }, [stats]);

  // Memoize icon components to prevent recreation on each render
  const icons = useMemo(() => {
    if (!stats) return null;

    return {
      netPL: <DollarSign color={stats.totalPL >= 0 ? THEME.profit : THEME.loss} size={24} />,
      winRate: <Target color={THEME.accent} size={24} />,
      profitFactor: <TrendingUp color={THEME.premium} size={24} />,
      expectancy: <Activity color={stats.expectancy >= 0 ? THEME.profit : THEME.loss} size={24} />,
    };
  }, [stats?.totalPL, stats?.expectancy]);

  // Memoize hasTrades check
  const hasTrades = useMemo(
    () => allTradesData && allTradesData.trades.length > 0,
    [allTradesData],
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={THEME.textPrimary} />
        <Text style={styles.loadingText}>Loading your trading data...</Text>
      </View>
    );
  }

  if (isErrorStats) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Error loading statistics.</Text>
        <Text style={styles.errorTextSub}>{statsError?.message}</Text>
      </View>
    );
  }

  if (!stats || !hasTrades || !memoizedMetrics || !icons) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.emptyText}>No trading data yet.</Text>
        <Text style={styles.emptyTextSub}>Upload your first file to get started.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>Key Metrics</Text>
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <MetricCard
              title="Net P&L"
              value={memoizedMetrics.netPL}
              color={memoizedMetrics.netPLColor}
              icon={icons.netPL}
            />
          </View>
          <View style={styles.gridItem}>
            <MetricCard
              title="Win Rate"
              value={memoizedMetrics.winRate}
              color="accent"
              icon={icons.winRate}
            />
          </View>
          <View style={styles.gridItem}>
            <MetricCard
              title="Profit Factor"
              value={memoizedMetrics.profitFactor}
              color="premium"
              icon={icons.profitFactor}
            />
          </View>
          <View style={styles.gridItem}>
            <MetricCard
              title="Expectancy"
              value={memoizedMetrics.expectancy}
              color={memoizedMetrics.expectancyColor}
              icon={icons.expectancy}
            />
          </View>
        </View>

        <Text style={styles.headerTitle}>Performance Summary</Text>
        <View style={styles.summaryList}>
          <MemoizedMetricRow title="Average Win" value={memoizedMetrics.averageWin} color="profit" />
          <MemoizedMetricRow title="Average Loss" value={memoizedMetrics.averageLoss} color="loss" />
          <MemoizedMetricRow title="Total Trades" value={memoizedMetrics.totalTrades} color="neutral" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    backgroundColor: THEME.background,
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  emptyText: {
    color: THEME.textPrimary,
    fontSize: 18,
    fontWeight: "600",
  },
  emptyTextSub: {
    color: THEME.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
  errorText: {
    color: THEME.loss,
    fontSize: 18,
    fontWeight: "600",
  },
  errorTextSub: {
    color: THEME.textSecondary,
    fontSize: 14,
    marginTop: 8,
    paddingHorizontal: 20,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    margin: -8, // Gutter
  },
  gridItem: {
    padding: 8,
    width: "50%",
  },
  headerTitle: {
    color: THEME.textPrimary,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    marginTop: 16,
  },
  loadingText: {
    color: THEME.textSecondary,
    fontSize: 16,
    marginTop: 16,
  },
  summaryList: {
    gap: 16,
  },
});

export default DashboardScreen;
