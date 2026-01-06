/**
 * @file AccountValueChart.tsx
 * @description A component to display the account value over time using a line chart.
 */

import React from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Defs, LinearGradient, Stop } from "react-native-svg";
import { CartesianChart, Line, Area } from "victory-native";
import { useBalance } from "@/hooks/useBalance";
import { Card } from "@/components/ui";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  profit: "#10B981",
  loss: "#EF4444",
  border: "#334155",
};

/**
 * Props for the AccountValueChart component.
 */
interface AccountValueChartProps {
  /**
   * The height of the chart container.
   * @default 220
   */
  height?: number;
  /**
   * Whether to show the title and current balance.
   * @default true
   */
  showTitle?: boolean;
}

interface ChartDataPoint {
  x: Date;
  y: number;
  label: string;
}

/**
 * A chart component that visualizes the user's account balance history.
 * It uses the `useBalance` hook to fetch data and `victory-native` for rendering the chart.
 *
 * @param {AccountValueChartProps} props The component props.
 * @returns {React.ReactElement} The rendered AccountValueChart component.
 */
/**
 * Formats a number as currency with $ prefix
 */
const formatCurrency = (value: number): string => {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

const AccountValueChart: React.FC<AccountValueChartProps> = ({
  height = 220,
  showTitle = true,
}) => {
  const { data, isLoading } = useBalance();

  // Transform balance entries to chart data format
  // Each entry has a running balance calculated from deposits/withdrawals
  const entries = data?.entries ?? [];
  const currentBalance = data?.runningBalance ?? 0;

  // Create chart data from entries with running balance
  const chartData: ChartDataPoint[] = entries
    .filter((entry) => entry.balance !== undefined)
    .map((entry) => ({
      x: new Date(entry.date),
      y: entry.balance ?? 0,
      label: `${new Date(entry.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}\n${formatCurrency(entry.balance ?? 0)}`,
    }))
    .sort((a, b) => a.x.getTime() - b.x.getTime());

  const renderLoading = () => (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={theme.accent} />
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.centered}>
      <Text style={styles.emptyText}>No data available</Text>
    </View>
  );

  const renderChart = () => (
    <CartesianChart<ChartDataPoint, "x", "y">
      data={chartData}
      xKey="x"
      yKeys={["y"]}
      padding={{ top: 20, bottom: 40, left: 65, right: 20 }}
      domainPadding={{ left: 20, right: 20 }}
      axisOptions={{
        formatXLabel: (date) =>
          new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        formatYLabel: (value) => formatCurrency(Number(value)),
        labelColor: theme.textSecondary,
        labelFontSize: 10,
        tickLabelProps: { fill: theme.textSecondary, fontSize: 10, dy: 5 },
      }}
    >
      {({ points }) => (
        <>
          <Defs>
            <LinearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={theme.accent} stopOpacity={0.3} />
              <Stop offset="100%" stopColor={theme.accent} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Area
            points={points.y}
            color="url(#gradient)"
            y0={0} // Add missing y0 prop
          />
          <Line points={points.y} color={theme.accent} strokeWidth={2} />
        </>
      )}
    </CartesianChart>
  );

  return (
    <Card style={styles.card}>
      {showTitle && (
        <View style={styles.header}>
          <Text style={styles.title}>Account Value</Text>
          <Text style={styles.balance}>{formatCurrency(currentBalance)}</Text>
        </View>
      )}
      <View style={[styles.chartContainer, { height }]}>
        {isLoading
          ? renderLoading()
          : chartData.length > 0
          ? renderChart()
          : renderEmpty()}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  balance: {
    color: theme.textPrimary,
    fontSize: 28,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: theme.primary,
    borderColor: theme.border,
    borderWidth: 1,
  },
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 16,
  },
  header: {
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    color: theme.textSecondary,
    fontSize: 16,
    marginBottom: 4,
  },
});

export { AccountValueChart };
export default AccountValueChart;
