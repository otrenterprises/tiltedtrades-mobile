import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, TrendingUp, TrendingDown, Wallet, AlertCircle } from "lucide-react-native";
import { format, parseISO } from "date-fns";

import { useBalance } from "@/hooks/useBalance";
import { BalanceEntryModal } from "@/components/balance/BalanceEntryModal";
import { Card } from "@/components/ui/Card";
import type { ApiBalanceEntry, BalanceEntryType } from "@/types/api/balance.types";

const COLORS = {
  background: "#0F172A",
  secondary: "#1E293B",
  tertiary: "#334155",
  accent: "#3B82F6",
  profit: "#10B981",
  loss: "#EF4444",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
};

const formatCurrency = (amount: number) => {
  const sign = amount < 0 ? "-" : "";
  return `${sign}$${Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (dateStr: string) => format(parseISO(dateStr), "MM/dd/yyyy");

const getTypeLabel = (type: BalanceEntryType) => {
  switch (type) {
    case "deposit":
      return "Deposit";
    case "withdrawal":
      return "Withdrawal";
    case "fee":
      return "Fee";
    case "commission_adjustment":
      return "Comm. Adj";
  }
};

interface BalanceSection {
  title: string;
  data: ApiBalanceEntry[];
  total: number;
}

export function BalanceScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ApiBalanceEntry | null>(null);

  const { data: balanceData, isLoading, error, refetch } = useBalance();
  // useDeleteBalanceEntry is imported but not explicitly used in the prompt's rendering logic.
  // We'll keep it imported as per the instruction but won't add UI for it without explicit instruction.
  // const { mutate: deleteEntry } = useDeleteBalanceEntry();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Group entries by month
  const sections: BalanceSection[] = useMemo(() => {
    const sorted = [...(balanceData?.entries || [])].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const grouped = sorted.reduce(
      (acc, entry) => {
        const monthKey = format(parseISO(entry.date), "MMMM yyyy");
        if (!acc[monthKey]) {
          acc[monthKey] = [];
        }
        acc[monthKey].push(entry);
        return acc;
      },
      {} as Record<string, ApiBalanceEntry[]>
    );

    return Object.entries(grouped).map(([title, data]) => ({
      title,
      data,
      total: data.reduce((sum, e) => {
        if (e.type === "deposit") return sum + e.amount;
        if (e.type === "withdrawal" || e.type === "fee") return sum - e.amount;
        return sum + e.amount; // commission_adjustment already signed
      }, 0),
    }));
  }, [balanceData?.entries]);

  // Calculate Totals
  const { totalDeposits, totalWithdrawals, totalFees, totalCommissionAdj, runningBalance } =
    useMemo(() => {
      const entries = balanceData?.entries || [];
      let deposits = 0,
        withdrawals = 0,
        fees = 0,
        commAdj = 0;

      entries.forEach((entry) => {
        switch (entry.type) {
          case "deposit":
            deposits += entry.amount;
            break;
          case "withdrawal":
            withdrawals += entry.amount;
            break;
          case "fee":
            fees += entry.amount;
            break;
          case "commission_adjustment":
            commAdj += entry.amount;
            break;
        }
      });

      return {
        totalDeposits: deposits,
        totalWithdrawals: withdrawals,
        totalFees: fees,
        totalCommissionAdj: commAdj,
        runningBalance: deposits - withdrawals - fees + commAdj,
      };
    }, [balanceData?.entries]);

  const handleAddEntry = useCallback(() => {
    setEditingEntry(null);
    setModalVisible(true);
  }, []);

  const handleEditEntry = useCallback((entry: ApiBalanceEntry) => {
    setEditingEntry(entry);
    setModalVisible(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalVisible(false);
    setEditingEntry(null);
  }, []);

  const renderSectionHeader = ({ section }: { section: BalanceSection }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <Text style={styles.sectionTotal}>{formatCurrency(section.total)}</Text>
    </View>
  );

  const renderItem = ({ item }: { item: ApiBalanceEntry }) => {
    const isProfit = item.amount >= 0;
    const isCommissionAdjProfit = item.type === "commission_adjustment" && isProfit;
    const amountColor =
      item.type === "deposit" || isCommissionAdjProfit ? COLORS.profit : COLORS.loss;
    const icon =
      item.type === "deposit" ? (
        <TrendingUp size={20} color={COLORS.profit} />
      ) : (
        <TrendingDown size={20} color={COLORS.loss} />
      );

    return (
      <TouchableOpacity onPress={() => handleEditEntry(item)}>
        <Card style={styles.entryCard}>
          <View style={styles.entryRow}>
            <View style={styles.typeBadge}>{icon}</View>
            <View style={styles.entryInfo}>
              <Text style={styles.entryDescription}>{item.description}</Text>
              <Text style={styles.textMuted}>
                {getTypeLabel(item.type)} • {formatDate(item.date)}
              </Text>
              {item.broker && item.account && (
                <Text style={styles.textMuted}>
                  {item.broker} - {item.account}
                </Text>
              )}
            </View>
            <Text style={[styles.entryAmount, { color: amountColor }]}>
              {formatCurrency(item.amount)}
            </Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const ListHeaderComponent = () => (
    <Card style={styles.summaryCard}>
      <View style={styles.summaryHeader}>
        <Wallet size={24} color={COLORS.textPrimary} />
        <Text style={styles.summaryTitle}>Running Balance</Text>
        <Text style={styles.summaryBalance}>{formatCurrency(runningBalance)}</Text>
      </View>
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Deposits</Text>
          <Text style={[styles.summaryValue, { color: COLORS.profit }]}>
            {formatCurrency(totalDeposits)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Withdrawals</Text>
          <Text style={[styles.summaryValue, { color: COLORS.loss }]}>
            {formatCurrency(totalWithdrawals)}
          </Text>
        </View>
      </View>
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Fees</Text>
          <Text style={[styles.summaryValue, { color: COLORS.loss }]}>
            {formatCurrency(totalFees)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Commissions</Text>
          <Text
            style={[
              styles.summaryValue,
              { color: totalCommissionAdj >= 0 ? COLORS.profit : COLORS.loss },
            ]}
          >
            {formatCurrency(totalCommissionAdj)}
          </Text>
        </View>
      </View>
    </Card>
  );

  const ListEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      {isLoading ? (
        <>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.emptyText}>Loading balance entries...</Text>
        </>
      ) : error ? (
        <>
          <AlertCircle size={48} color={COLORS.loss} />
          <Text style={styles.emptyText}>Error loading data: {error.message}</Text>
          {/* A retry button could be added here */}
        </>
      ) : (
        <>
          <Text style={styles.emptyText}>No balance entries found.</Text>
          <Text style={styles.textMuted}>Add your first entry using the + button.</Text>
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {isLoading && !refreshing && !balanceData ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.emptyText}>Loading balance...</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.entryId}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          ListHeaderComponent={ListHeaderComponent}
          ListEmptyComponent={ListEmptyComponent}
          contentContainerStyle={
            sections.length === 0 && !isLoading && !error
              ? styles.emptySectionListContent
              : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.textPrimary}
            />
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={handleAddEntry}>
        <Plus size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <BalanceEntryModal
        isVisible={modalVisible}
        onClose={handleModalClose}
        entry={editingEntry}
        onSave={refetch}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  emptyContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minHeight: 200,
    padding: 20, // Ensure it takes up some space
  },
  emptySectionListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },
  entryAmount: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  entryCard: {
    backgroundColor: COLORS.secondary,
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 12,
  },
  entryDescription: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "500",
  },
  entryInfo: {
    flex: 1,
  },
  entryRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  fab: {
    alignItems: "center",
    backgroundColor: COLORS.accent,
    borderRadius: 28,
    bottom: 24,
    elevation: 8, // Android shadow
    height: 56,
    justifyContent: "center",
    position: "absolute",
    right: 24,
    shadowColor: COLORS.textPrimary, // iOS shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    width: 56,
  },
  sectionHeader: {
    alignItems: "center",
    backgroundColor: COLORS.tertiary,
    borderBottomColor: COLORS.secondary,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTotal: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  summaryBalance: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  summaryCard: {
    backgroundColor: COLORS.secondary,
    margin: 16,
    padding: 16,
  },
  summaryHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 12,
  },
  summaryItem: {
    alignItems: "flex-start",
    flex: 1, // Align text to the left within the item
  },
  summaryLabel: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  summaryTitle: {
    color: COLORS.textPrimary,
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 2,
  },
  textMuted: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  typeBadge: {
    alignItems: "center",
    backgroundColor: COLORS.tertiary,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    marginRight: 12,
    width: 36,
  },
});

export default BalanceScreen;
