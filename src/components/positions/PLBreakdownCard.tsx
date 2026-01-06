import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

// Helper function to format currency
const formatCurrency = (value: number) => {
  const absValue = Math.abs(value).toFixed(2);
  return value < 0 ? `-$${absValue}` : `$${absValue}`;
};

// Helper function to get color based on value
const getValueColor = (value: number) => {
  return value >= 0 ? styles.profit : styles.loss;
};

// Helper function to format dates
const formatDate = (date: Date | string | null | undefined) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const month = monthNames[d.getMonth()];
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${month} ${day}, ${year} ${hours}:${minutes}`;
};

export interface PLBreakdownCardProps {
  grossPL: number;
  commission: number;
  netPL: number;
  entryPrice?: number;
  exitPrice?: number;
  entryDate?: Date | string;
  exitDate?: Date | string | null;
  duration?: string;
  fifoTradeCount?: number;
  hasCommissionOverride?: boolean;
  onEditCommission?: () => void;
}

const PLBreakdownCard: React.FC<PLBreakdownCardProps> = ({
  grossPL,
  commission,
  netPL,
  entryPrice,
  exitPrice,
  entryDate,
  exitDate,
  duration,
  fifoTradeCount,
  hasCommissionOverride,
  onEditCommission,
}) => {
  const formattedEntryDate = formatDate(entryDate);
  const formattedExitDate = formatDate(exitDate);

  const CommissionRow = () => (
    <View style={styles.row}>
      <Text style={styles.label}>
        Commission {hasCommissionOverride && <Text style={styles.overrideIndicator}>*</Text>}
      </Text>
      <Text style={[styles.value, styles.loss]}>{formatCurrency(commission)}</Text>
    </View>
  );

  return (
    <View style={styles.card}>
      {/* P&L Breakdown Section */}
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.label}>Gross P&L</Text>
          <Text style={[styles.value, getValueColor(grossPL)]}>{formatCurrency(grossPL)}</Text>
        </View>

        {onEditCommission ? (
          <TouchableOpacity onPress={onEditCommission}>
            <CommissionRow />
          </TouchableOpacity>
        ) : (
          <CommissionRow />
        )}

        <View style={styles.separator} />

        <View style={styles.row}>
          <Text style={[styles.label, styles.netLabel]}>Net P&L</Text>
          <Text style={[styles.value, styles.netValue, getValueColor(netPL)]}>
            {formatCurrency(netPL)}
          </Text>
        </View>
      </View>

      {/* Entry/Exit Section */}
      {(entryPrice !== undefined ||
        exitPrice !== undefined ||
        formattedEntryDate ||
        formattedExitDate) && (
        <View style={styles.section}>
          <View style={styles.separator} />
          {entryPrice !== undefined && (
            <View style={styles.row}>
              <Text style={styles.label}>Avg Entry Price</Text>
              <Text style={styles.value}>{`$${entryPrice.toFixed(2)}`}</Text>
            </View>
          )}
          {formattedEntryDate && (
            <View style={styles.row}>
              <Text style={styles.label}>Entry Date</Text>
              <Text style={styles.dateValue}>{formattedEntryDate}</Text>
            </View>
          )}
          {exitPrice !== undefined && (
            <View style={styles.row}>
              <Text style={styles.label}>Avg Exit Price</Text>
              <Text style={styles.value}>{`$${exitPrice.toFixed(2)}`}</Text>
            </View>
          )}
          {formattedExitDate && (
            <View style={styles.row}>
              <Text style={styles.label}>Exit Date</Text>
              <Text style={styles.dateValue}>{formattedExitDate}</Text>
            </View>
          )}
        </View>
      )}

      {/* Duration and FIFO Section */}
      {(duration || fifoTradeCount) && (
        <View style={styles.section}>
          <View style={styles.separator} />
          {duration && (
            <View style={styles.row}>
              <Text style={styles.label}>Duration</Text>
              <Text style={styles.value}>{duration}</Text>
            </View>
          )}
          {fifoTradeCount && fifoTradeCount > 1 && (
            <View style={styles.row}>
              <Text style={styles.label}>FIFO Trades</Text>
              <Text style={styles.value}>{fifoTradeCount}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  dateValue: {
    color: "#CBD5E1",
    fontFamily: "monospace",
    fontSize: 14,
  },
  label: {
    color: "#94A3B8",
    fontSize: 14,
  },
  loss: {
    color: "#EF4444",
  },
  netLabel: {
    color: "#CBD5E1",
    fontSize: 16,
    fontWeight: "bold",
  },
  netValue: {
    fontSize: 18,
  },
  overrideIndicator: {
    color: "#FBBF24",
    fontSize: 14,
    fontWeight: "bold",
  },
  profit: {
    color: "#22C55E",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  section: {
    marginBottom: 8,
  },
  separator: {
    backgroundColor: "#334155",
    height: 1,
    marginVertical: 8,
  },
  value: {
    fontFamily: "monospace",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default PLBreakdownCard;
