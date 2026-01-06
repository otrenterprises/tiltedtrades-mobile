import { ReactNode, memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { TrendingDown, TrendingUp } from "lucide-react-native";

const themeColors = {
  profit: "#10B981",
  loss: "#EF4444",
  accent: "#3B82F6",
  caution: "#F59E0B",
  premium: "#8B5CF6",
  primary: "#F8FAFC",
  secondary: "#94A3B8",
  neutralBg: "#1E293B",
  neutralBorder: "#334155",
};

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    label?: string;
  };
  icon?: ReactNode;
  color?: "profit" | "loss" | "accent" | "caution" | "premium" | "neutral";
}

const colorStyles = {
  profit: {
    container: {
      backgroundColor: "rgba(16, 185, 129, 0.1)",
      borderColor: "rgba(16, 185, 129, 0.2)",
    },
    valueText: {
      color: themeColors.profit,
    },
  },
  loss: {
    container: {
      backgroundColor: "rgba(239, 68, 68, 0.1)",
      borderColor: "rgba(239, 68, 68, 0.2)",
    },
    valueText: {
      color: themeColors.loss,
    },
  },
  accent: {
    container: {
      backgroundColor: "rgba(59, 130, 246, 0.1)",
      borderColor: "rgba(59, 130, 246, 0.2)",
    },
    valueText: {
      color: themeColors.accent,
    },
  },
  caution: {
    container: {
      backgroundColor: "rgba(245, 158, 11, 0.1)",
      borderColor: "rgba(245, 158, 11, 0.2)",
    },
    valueText: {
      color: themeColors.caution,
    },
  },
  premium: {
    container: {
      backgroundColor: "rgba(139, 92, 246, 0.1)",
      borderColor: "rgba(139, 92, 246, 0.2)",
    },
    valueText: {
      color: themeColors.premium,
    },
  },
  neutral: {
    container: {
      backgroundColor: themeColors.neutralBg,
      borderColor: themeColors.neutralBorder,
    },
    valueText: {
      color: themeColors.primary,
    },
  },
};

export const MetricCard = memo(function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  color = "neutral",
}: MetricCardProps) {
  const stylesForColor = colorStyles[color];

  const trendColor = trend
    ? trend.value > 0
      ? themeColors.profit
      : trend.value < 0
        ? themeColors.loss
        : themeColors.secondary
    : themeColors.secondary;

  return (
    <View style={[styles.container, stylesForColor.container]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>{title}</Text>
        </View>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
      </View>
      <View style={styles.content}>
        <Text style={[styles.valueText, stylesForColor.valueText]}>{value}</Text>
        {(subtitle || trend) && (
          <View style={styles.footer}>
            {subtitle && (
              <Text style={styles.subtitleText} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
            {trend && (
              <View style={styles.trendContainer}>
                {trend.value > 0 ? (
                  <TrendingUp color={trendColor} width={12} height={12} />
                ) : trend.value < 0 ? (
                  <TrendingDown color={trendColor} width={12} height={12} />
                ) : null}
                <Text style={[styles.trendText, { color: trendColor }]}>
                  {trend.value > 0 ? "+" : ""}
                  {trend.value.toFixed(1)}%{trend.label && " " + trend.label}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  content: {
    gap: 4,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  iconContainer: {
    marginLeft: 8,
  },
  subtitleText: {
    color: themeColors.secondary,
    flex: 1,
    fontSize: 12,
    minWidth: 0,
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: themeColors.secondary,
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  trendContainer: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 0,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
  },
  valueText: {
    fontFamily: "monospace",
    fontSize: 30,
    fontWeight: "700",
  },
});
