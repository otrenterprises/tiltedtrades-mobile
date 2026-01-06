/**
 * PositionDetailsScreen
 *
 * Displays detailed information about a closed trading position.
 */
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useNavigation } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useTrade } from "@/hooks";
import { PLBreakdownCard } from "@/components/positions";
import type { TradesStackParamList } from "@/navigation/MainNavigator";

// Navigation Props
type PositionDetailsScreenRouteProp = NativeStackScreenProps<
  TradesStackParamList,
  "PositionDetails"
>["route"];

// Helper Functions
const formatCurrency = (value: number | null | undefined): string => {
  if (value == null) return "$0.00";
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
};

const formatDateTime = (date: Date | null | undefined): string => {
  if (!date) return "N/A";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDuration = (entryDate: Date, exitDate: Date): string => {
  const diffMs = exitDate.getTime() - entryDate.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`;
  if (diffHours > 0) return `${diffHours}h ${diffMinutes % 60}m`;
  if (diffMinutes > 0) return `${diffMinutes}m ${diffSeconds % 60}s`;
  return `${diffSeconds}s`;
};

export const PositionDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<PositionDetailsScreenRouteProp>();
  const { positionId } = route.params;

  const { data: trade, isLoading, error, refetch } = useTrade(positionId, "perPosition");

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading position...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Failed to load position data.</Text>
        <Text style={styles.errorSubText}>{(error as Error).message}</Text>
        <TouchableOpacity style={styles.button} onPress={() => refetch()}>
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!trade) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Trade not found.</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const {
    symbol,
    side,
    quantity,
    entryPrice,
    exitPrice,
    pl,
    commission,
    entryDate,
    exitDate,
    tradingDay,
    broker,
    account,
    fifoTradeCount,
    hasJournal,
    hasCommissionOverride,
  } = trade;

  const grossPL = pl + commission;
  const netPL = pl;
  const duration = exitDate ? formatDuration(entryDate, exitDate) : "N/A";
  const sideText = side.charAt(0).toUpperCase() + side.slice(1);

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.symbolContainer}>
            <Text style={styles.symbol}>{symbol}</Text>
            <View
              style={[styles.sideBadge, side === "long" ? styles.longBadge : styles.shortBadge]}
            >
              <Text style={styles.sideText}>{sideText}</Text>
            </View>
          </View>
          <View style={styles.priceInfo}>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Entry</Text>
              <Text style={styles.priceValue}>{formatCurrency(entryPrice)}</Text>
            </View>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Exit</Text>
              <Text style={styles.priceValue}>{formatCurrency(exitPrice)}</Text>
            </View>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Qty</Text>
              <Text style={styles.priceValue}>{quantity}</Text>
            </View>
          </View>
        </View>

        {/* P&L Breakdown Card */}
        <PLBreakdownCard
          grossPL={grossPL}
          commission={commission}
          netPL={netPL}
          entryDate={entryDate}
          exitDate={exitDate}
          duration={duration}
        />

        {/* Trade Info Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Trade Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Trading Day</Text>
            <Text style={styles.infoValue}>{formatDateTime(new Date(tradingDay))}</Text>
          </View>
          {broker && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Broker</Text>
              <Text style={styles.infoValue}>{broker}</Text>
            </View>
          )}
          {account && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Account</Text>
              <Text style={styles.infoValue}>{account}</Text>
            </View>
          )}
          {(fifoTradeCount ?? 0) > 1 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>FIFO Trades</Text>
              <Text style={styles.infoValue}>{fifoTradeCount}</Text>
            </View>
          )}
        </View>

        {/* Journal Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Journal</Text>
          <Text style={styles.placeholderText}>
            {hasJournal ? "Journal entry attached." : "No journal entry for this position."}
          </Text>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>{hasJournal ? "View Journal" : "Create Journal"}</Text>
          </TouchableOpacity>
        </View>

        {/* Commission Override Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Commission</Text>
          <Text style={styles.placeholderText}>
            {hasCommissionOverride
              ? "Commission has been overridden."
              : "Using default commission."}
          </Text>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Edit Commission</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "#3B82F6",
    borderRadius: 6,
    marginTop: 8,
    paddingVertical: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  cardTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#0F172A",
    flex: 1,
  },
  errorSubText: {
    color: "#94A3B8",
    marginBottom: 16,
  },
  errorText: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  header: {
    marginBottom: 16,
  },
  infoLabel: {
    color: "#94A3B8",
    fontSize: 14,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  infoValue: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "500",
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 16,
    marginTop: 12,
  },
  longBadge: {
    backgroundColor: "#22C55E",
  },
  placeholderText: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  priceInfo: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 12,
  },
  priceItem: {
    alignItems: "center",
  },
  priceLabel: {
    color: "#94A3B8",
    fontSize: 14,
    marginBottom: 4,
  },
  priceValue: {
    color: "#F8FAFC",
    fontFamily: "monospace",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  shortBadge: {
    backgroundColor: "#EF4444",
  },
  sideBadge: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sideText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  symbol: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "bold",
  },
  symbolContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
});

export default PositionDetailsScreen;
