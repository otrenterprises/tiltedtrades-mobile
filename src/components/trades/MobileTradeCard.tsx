/**
 * MobileTradeCard - Trade card component for displaying trade information
 * Adapted from web version for React Native
 *
 * Performance optimizations:
 * - Wrapped with React.memo with custom comparison function
 * - Stable onPress handler via useCallback in parent
 * - Fixed height for getItemLayout optimization
 */

import React, { memo, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

// Trade type definition
export interface Trade {
  id: string;
  symbol: string;
  side: "Long" | "Short";
  entryDate: Date | string;
  exitDate: Date | string | null;
  entryPrice: number;
  exitPrice: number | null;
  quantity: number;
  pl: number;
  plPercent: number;
  duration: number;
  commission: number;
  status: "open" | "closed";
  broker?: string;
  account?: string;
  hasJournal?: boolean;
  hasCommissionOverride?: boolean;
  fifoTradeCount?: number;
  isPartiallyOpen?: boolean;
}

interface MobileTradeCardProps {
  trade: Trade;
  dateFormat?: string;
  onPress?: (trade: Trade) => void;
}

/** Fixed height for trade card - used by getItemLayout for FlatList optimization */
export const TRADE_CARD_HEIGHT = 180;

/**
 * Custom comparison function for React.memo
 * Only re-renders if trade data or dateFormat changes
 * Note: onPress is intentionally excluded since parent should use useCallback/useMemoizedCallback
 */
function arePropsEqual(prevProps: MobileTradeCardProps, nextProps: MobileTradeCardProps): boolean {
  // Quick reference check for trade object
  if (prevProps.trade === nextProps.trade && prevProps.dateFormat === nextProps.dateFormat) {
    return true;
  }

  // Deep comparison of trade properties that affect rendering
  const prevTrade = prevProps.trade;
  const nextTrade = nextProps.trade;

  return (
    prevProps.dateFormat === nextProps.dateFormat &&
    prevTrade.id === nextTrade.id &&
    prevTrade.symbol === nextTrade.symbol &&
    prevTrade.side === nextTrade.side &&
    prevTrade.pl === nextTrade.pl &&
    prevTrade.quantity === nextTrade.quantity &&
    prevTrade.entryPrice === nextTrade.entryPrice &&
    prevTrade.exitPrice === nextTrade.exitPrice &&
    prevTrade.commission === nextTrade.commission &&
    prevTrade.status === nextTrade.status &&
    prevTrade.hasJournal === nextTrade.hasJournal &&
    prevTrade.fifoTradeCount === nextTrade.fifoTradeCount &&
    prevTrade.isPartiallyOpen === nextTrade.isPartiallyOpen &&
    String(prevTrade.entryDate) === String(nextTrade.entryDate) &&
    String(prevTrade.exitDate) === String(nextTrade.exitDate)
  );
}

// Utility functions
function formatCurrency(value: number): string {
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}

function formatDate(date: Date | string, format?: string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();

  if (format === "DD/MM/YYYY") {
    return `${day}/${month}/${year}`;
  }
  return `${month}/${day}/${year}`;
}

function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export const MobileTradeCard = memo(function MobileTradeCard({
  trade,
  dateFormat,
  onPress,
}: MobileTradeCardProps) {
  const isProfit = trade.pl >= 0;
  const plColor = isProfit ? "#22C55E" : "#EF4444"; // profit green / loss red

  // Optimized press handler - stable reference when onPress doesn't change
  const handlePress = useCallback(() => {
    if (onPress) {
      onPress(trade);
    }
  }, [onPress, trade]);

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.7}>
      {/* Top row: Symbol/Side and P&L */}
      <View style={styles.topRow}>
        <View style={styles.symbolContainer}>
          <Text style={styles.symbol}>{trade.symbol}</Text>
          <View
            style={[styles.sideBadge, trade.side === "Long" ? styles.longBadge : styles.shortBadge]}
          >
            <Text
              style={[styles.sideText, trade.side === "Long" ? styles.longText : styles.shortText]}
            >
              {trade.side}
            </Text>
          </View>
        </View>
        <View style={styles.plContainer}>
          <Text style={[styles.plValue, { color: plColor }]}>{formatCurrency(trade.pl)}</Text>
        </View>
      </View>

      {/* Middle row: Date/Time and Trade Details */}
      <View style={styles.middleRow}>
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>
            {formatDate(trade.exitDate || trade.entryDate, dateFormat)}
          </Text>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>In: </Text>
            <Text style={styles.timeValue}>{formatTime(trade.entryDate)}</Text>
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Out: </Text>
            <Text style={styles.timeValue}>
              {trade.exitDate ? formatTime(trade.exitDate) : "---"}
            </Text>
          </View>
        </View>
        <View style={styles.priceContainer}>
          <View style={styles.priceRow}>
            <Text style={styles.priceValue}>{trade.entryPrice.toFixed(2)}</Text>
            <Text style={styles.priceArrow}> {">"} </Text>
            <Text style={styles.priceValue}>{trade.exitPrice?.toFixed(2) || "---"}</Text>
          </View>
          <Text style={styles.quantityText}>
            {trade.quantity} {trade.quantity === 1 ? "contract" : "contracts"}
          </Text>
          <View style={styles.tradeCountRow}>
            <Text style={styles.tradeCountText}>
              {trade.fifoTradeCount || 1} {(trade.fifoTradeCount || 1) === 1 ? "trade" : "trades"}
            </Text>
            {trade.isPartiallyOpen && <Text style={styles.partialText}> - Partial</Text>}
          </View>
        </View>
      </View>

      {/* Bottom row: Commission and Status indicators */}
      <View style={styles.bottomRow}>
        <View style={styles.commissionContainer}>
          <Text style={styles.commissionLabel}>Comm: </Text>
          <Text style={styles.commissionValue}>{formatCurrency(trade.commission)}</Text>
        </View>
        <View style={styles.statusContainer}>
          {trade.hasJournal && (
            <View style={styles.journalBadge}>
              <Text style={styles.journalText}>Journal</Text>
            </View>
          )}
          {trade.status === "open" && (
            <View style={styles.openBadge}>
              <Text style={styles.openText}>Open</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}, arePropsEqual);

const styles = StyleSheet.create({
  bottomRow: {
    alignItems: "center",
    borderTopColor: "#334155",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  commissionContainer: {
    flexDirection: "row",
  },
  commissionLabel: {
    color: "#94A3B8",
    fontSize: 12,
  },
  commissionValue: {
    color: "#EF4444",
    fontFamily: "monospace",
    fontSize: 12,
  },
  container: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  dateContainer: {
    flex: 1,
  },
  dateText: {
    color: "#94A3B8",
    fontSize: 14,
    marginBottom: 4,
  },
  journalBadge: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  journalText: {
    color: "#3B82F6",
    fontSize: 12,
    fontWeight: "500",
  },
  longBadge: {
    backgroundColor: "rgba(34, 197, 94, 0.2)",
  },
  longText: {
    color: "#22C55E",
  },
  middleRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  openBadge: {
    backgroundColor: "rgba(234, 179, 8, 0.2)",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  openText: {
    color: "#EAB308",
    fontSize: 12,
    fontWeight: "500",
  },
  partialText: {
    color: "#EAB308",
    fontSize: 12,
  },
  plContainer: {
    alignItems: "flex-end",
  },
  plValue: {
    fontFamily: "monospace",
    fontSize: 18,
    fontWeight: "700",
  },
  priceArrow: {
    color: "#64748B",
    fontSize: 14,
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  priceRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  priceValue: {
    color: "#CBD5E1",
    fontFamily: "monospace",
    fontSize: 14,
  },
  quantityText: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 4,
  },
  shortBadge: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  shortText: {
    color: "#EF4444",
  },
  sideBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sideText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusContainer: {
    flexDirection: "row",
    gap: 8,
  },
  symbol: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "700",
  },
  symbolContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  timeLabel: {
    color: "#CBD5E1",
    fontSize: 12,
  },
  timeRow: {
    flexDirection: "row",
  },
  timeValue: {
    color: "#94A3B8",
    fontFamily: "monospace",
    fontSize: 12,
  },
  topRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  tradeCountRow: {
    flexDirection: "row",
  },
  tradeCountText: {
    color: "#94A3B8",
    fontSize: 12,
  },
});

export default MobileTradeCard;
