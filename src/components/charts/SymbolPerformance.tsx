import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import {
  CartesianChart,
  Bar,
  // Removed VictoryAxis and VictoryVoronoiContainer
} from "victory-native";

// Theme Colors
const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  profit: "#10B981",
  loss: "#EF4444",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  border: "#334155", // Added border
};

// Component Props
interface SymbolData {
  symbol: string;
  pnl: number;
  tradeCount: number;
}

interface SymbolPerformanceProps {
  data: SymbolData[];
  maxItems?: number; // default 10
}

const SymbolPerformance: React.FC<SymbolPerformanceProps> = ({ data, maxItems = 10 }) => {
  const processedData = useMemo(() => {
    if (!data) return [];
    return data
      .slice() // Create a shallow copy to avoid mutating the original array
      .sort((a, b) => b.pnl - a.pnl)
      .slice(0, maxItems);
  }, [data, maxItems]);

  if (processedData.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No symbol data available</Text>
        </View>
      </View>
    );
  }

  const chartHeight = processedData.length * 40;

  return (
    <View style={styles.container}>
      <ScrollView horizontal>
        <View style={{ height: chartHeight + 50 }}>
          <CartesianChart<SymbolData, "symbol", "pnl">
            data={processedData}
            xKey="symbol"
            yKeys={["pnl"]}
            padding={{ top: 20, bottom: 30, left: 70, right: 60 }}
            axisOptions={{
              formatXLabel: (symbol: string) =>
                symbol.length > 8 ? `${symbol.substring(0, 7)}...` : symbol,
              formatYLabel: (pnl: number) => `$${pnl / 1000}k`,
              labelColor: theme.textSecondary,
              tickColor: "transparent",
              axisColor: "transparent",
              labelFontSize: 12,
              tickLabelProps: { fill: theme.textSecondary, fontSize: 12 },
              gridColor: theme.secondary,
              gridDashArray: "4, 4",
            }}
          >
            {({ points, chartBounds }) => (
              <Bar
                points={points.pnl}
                color={({ datum }: { datum: SymbolData }) =>
                  datum.pnl >= 0 ? theme.profit : theme.loss
                }
                barWidth={20}
                chartBounds={chartBounds}
                // cornerRadius and barRatio are not directly supported by this Bar component in new API
                // animation props need to be handled separately or are part of CartesianChart
              />
            )}
          </CartesianChart>
        </View>
      </ScrollView>
    </View>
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
  container: {
    // No padding/margin - parent section handles that
  },
  emptyContainer: {
    alignItems: "center",
    backgroundColor: theme.secondary,
    borderRadius: 8,
    height: 150,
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

const MemoizedSymbolPerformance = React.memo(SymbolPerformance);
export { MemoizedSymbolPerformance as SymbolPerformance };
export type { SymbolData, SymbolPerformanceProps };
export default MemoizedSymbolPerformance;
