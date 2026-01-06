import React, { memo } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { Pie } from "victory-native";
import { Svg, Text as SvgText } from "react-native-svg";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  profit: "#10B981",
  loss: "#EF4444",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
};

interface WinLossDistributionProps {
  winCount: number;
  lossCount: number;
}

const WinLossDistribution: React.FC<WinLossDistributionProps> = memo(({ winCount, lossCount }) => {
  const totalTrades = winCount + lossCount;
  const { width } = Dimensions.get("window");
  const chartSize = width * 0.8;
  const innerRadius = chartSize * 0.3;

  if (totalTrades === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No trades to analyze.</Text>
        </View>
      </View>
    );
  }

  const winPercentage = (winCount / totalTrades) * 100;
  const lossPercentage = (lossCount / totalTrades) * 100;

  const data = [
    { x: "Wins", y: winCount, percentage: winPercentage },
    { x: "Losses", y: lossCount, percentage: lossPercentage },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        <Svg width={chartSize} height={chartSize}>
          <Pie
            data={data}
            innerRadius={innerRadius}
            padAngle={1}
            colorScale={[theme.profit, theme.loss]}
            labelComponent={
              <SvgText
                textAnchor="middle"
                style={{
                  fill: theme.textPrimary,
                  fontSize: 14,
                  fontWeight: "bold",
                }}
              />
            }
          />
          <SvgText
            textAnchor="middle"
            style={[
              { fill: theme.textPrimary, fontSize: 24, fontWeight: "bold" },
              { fill: theme.textSecondary, fontSize: 14 },
            ]}
            x={chartSize / 2}
            y={chartSize / 2}
            text={[`${totalTrades}`, "Trades"]}
          />
        </Svg>
      </View>
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: theme.profit }]} />
          <Text style={styles.legendText}>Wins:</Text>
          <Text style={styles.legendCount}>{winCount}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: theme.loss }]} />
          <Text style={styles.legendText}>Losses:</Text>
          <Text style={styles.legendCount}>{lossCount}</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  container: {
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    height: 150,
    justifyContent: "center",
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 16,
  },
  legendContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    width: "80%",
  },
  legendCount: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: "600",
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
  },
  legendSwatch: {
    borderRadius: 3,
    height: 12,
    marginRight: 8,
    width: 12,
  },
  legendText: {
    color: theme.textSecondary,
    fontSize: 14,
    marginRight: 6,
  },
});

export { WinLossDistribution };
export default WinLossDistribution;
