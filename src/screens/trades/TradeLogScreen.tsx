/**
 * Trade Log Screen - Displays list of trades using OptimizedFlatList
 * Implements pull-to-refresh, pagination, and performant scrolling
 *
 * Performance optimizations:
 * - Uses OptimizedFlatList with pre-configured performance settings
 * - getItemLayout for fixed-height items (skips layout measurement)
 * - Memoized callbacks prevent unnecessary child re-renders
 * - useMemoizedCallback for stable onPress handler reference
 */

import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ListRenderItemInfo,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MobileTradeCard, Trade } from "@/components/trades";
import { OptimizedFlatList } from "@/components/common/OptimizedFlatList";
import { useMemoizedCallback } from "@/hooks/useMemoizedCallback";

// Mock hook - replace with actual useFilteredTrades from @/hooks when available
function useFilteredTrades() {
  const [isRefetching, setIsRefetching] = useState(false);

  // Mock data for development - replace with actual API call
  const mockTrades: Trade[] = [
    {
      id: "1",
      symbol: "MES",
      side: "Long",
      entryDate: new Date("2024-01-15T09:30:00"),
      exitDate: new Date("2024-01-15T10:15:00"),
      entryPrice: 4850.25,
      exitPrice: 4862.5,
      quantity: 2,
      pl: 122.5,
      plPercent: 0.25,
      duration: 45,
      commission: 4.5,
      status: "closed",
      hasJournal: true,
      fifoTradeCount: 1,
    },
    {
      id: "2",
      symbol: "NQ",
      side: "Short",
      entryDate: new Date("2024-01-15T11:00:00"),
      exitDate: new Date("2024-01-15T11:45:00"),
      entryPrice: 17250.0,
      exitPrice: 17285.0,
      quantity: 1,
      pl: -70.0,
      plPercent: -0.2,
      duration: 45,
      commission: 4.5,
      status: "closed",
      fifoTradeCount: 2,
    },
    {
      id: "3",
      symbol: "ES",
      side: "Long",
      entryDate: new Date("2024-01-14T14:30:00"),
      exitDate: new Date("2024-01-14T15:00:00"),
      entryPrice: 4845.0,
      exitPrice: 4858.75,
      quantity: 1,
      pl: 68.75,
      plPercent: 0.28,
      duration: 30,
      commission: 4.5,
      status: "closed",
      fifoTradeCount: 1,
    },
    {
      id: "4",
      symbol: "MES",
      side: "Short",
      entryDate: new Date("2024-01-14T10:00:00"),
      exitDate: null,
      entryPrice: 4852.0,
      exitPrice: null,
      quantity: 3,
      pl: 0,
      plPercent: 0,
      duration: 0,
      commission: 0,
      status: "open",
      isPartiallyOpen: true,
      fifoTradeCount: 1,
    },
  ];

  const refetch = useCallback(() => {
    setIsRefetching(true);
    // Simulate API call
    setTimeout(() => {
      setIsRefetching(false);
    }, 1000);
  }, []);

  return {
    data: { trades: mockTrades, total: mockTrades.length },
    isLoading: false,
    isRefetching,
    error: null as Error | null,
    refetch,
  };
}

type SortDirection = "asc" | "desc";

/**
 * getItemLayout optimization for FlatList
 * Since MobileTradeCard has a fixed height, we can skip layout measurement
 * This significantly improves scroll performance for large lists
 */
const getItemLayout = (_data: ArrayLike<Trade> | null | undefined, index: number) => ({
  length: 180,
  offset: 180 * index,
  index,
});

export function TradeLogScreen(): React.JSX.Element {
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch trades using the hook
  const { data, isLoading, error, refetch, isRefetching } = useFilteredTrades();

  const trades = data?.trades || [];

  // Sort trades by date (newest first by default)
  const sortedTrades = useMemo(() => {
    return [...trades].sort((a, b) => {
      const dateA = new Date(a.exitDate || a.entryDate).getTime();
      const dateB = new Date(b.exitDate || b.entryDate).getTime();

      return sortDirection === "desc" ? dateB - dateA : dateA - dateB;
    });
  }, [trades, sortDirection]);

  // Toggle sort direction
  const toggleSort = useCallback(() => {
    setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
  }, []);

  // Handle pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Handle trade press - uses useMemoizedCallback for stable reference
  // This prevents MobileTradeCard re-renders when the parent re-renders
  const handleTradePress = useMemoizedCallback((trade: Trade) => {
    // Navigate to trade details
    console.log("Trade pressed:", trade.id);
  });

  // Render individual trade card
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Trade>) => (
      <MobileTradeCard trade={item} dateFormat="MM/DD/YYYY" onPress={handleTradePress} />
    ),
    [handleTradePress]
  );

  // Key extractor for FlatList
  const keyExtractor = useCallback((item: Trade) => item.id, []);

  // Render empty state
  const renderEmptyComponent = useCallback(() => {
    if (isLoading) {
      return null;
    }
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Trades Yet</Text>
        <Text style={styles.emptySubtitle}>Upload your first trade file to get started</Text>
      </View>
    );
  }, [isLoading]);

  // Render list header with sort controls
  const renderListHeader = useCallback(
    () => (
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.sortButton} onPress={toggleSort}>
          <Text style={styles.sortButtonText}>
            {sortDirection === "desc" ? "Newest First" : "Oldest First"}
          </Text>
          <Text style={styles.sortIcon}>{sortDirection === "desc" ? "v" : "^"}</Text>
        </TouchableOpacity>
        <Text style={styles.countText}>
          {sortedTrades.length} {sortedTrades.length === 1 ? "trade" : "trades"}
        </Text>
      </View>
    ),
    [sortDirection, sortedTrades.length, toggleSort]
  );

  // Render footer (loading more indicator)
  const renderListFooter = useCallback(() => {
    if (!isRefetching) {
      return <View style={styles.footerSpacer} />;
    }
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#3B82F6" />
      </View>
    );
  }, [isRefetching]);

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading trades...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error Loading Trades</Text>
          <Text style={styles.errorMessage}>{error.message}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Trades</Text>
        <Text style={styles.subtitle}>View and manage your trades</Text>
      </View>

      <OptimizedFlatList<Trade>
        data={sortedTrades}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={renderListFooter}
        refreshing={refreshing}
        onRefresh={onRefresh}
        showsVerticalScrollIndicator={false}
        getItemLayout={getItemLayout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0F172A",
    flex: 1,
  },
  countText: {
    color: "#64748B",
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 48,
  },
  emptySubtitle: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
  },
  emptyTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  errorContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  errorMessage: {
    color: "#94A3B8",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  errorTitle: {
    color: "#EF4444",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  footerLoader: {
    alignItems: "center",
    paddingVertical: 16,
  },
  footerSpacer: {
    height: 24,
  },
  headerContainer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    marginTop: 8,
  },
  listContent: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  sortButton: {
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sortButtonText: {
    color: "#CBD5E1",
    fontSize: 14,
    marginRight: 4,
  },
  sortIcon: {
    color: "#94A3B8",
    fontSize: 12,
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 14,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  titleContainer: {
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});

export default TradeLogScreen;
