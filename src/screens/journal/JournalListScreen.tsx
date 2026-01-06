/**
 * JournalListScreen - Displays list of trade journals with search, filter, and pull-to-refresh
 * Generated with Gemini CLI, refined for production use
 */

import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  ListRenderItemInfo,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, CompositeNavigationProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { Search, ChevronDown, ArrowUp, ArrowDown, XCircle } from "lucide-react-native";

import { useJournals, useJournalTags } from "@/hooks/useJournal";
import { JournalCard } from "@/components/journal";
import type { TradeJournal } from "@/types/api/journal.types";
import type {
  JournalStackParamList,
  TradesStackParamList,
  MainTabParamList,
} from "@/navigation/MainNavigator";

// Navigation prop type for cross-tab navigation to Trades tab
type JournalListScreenNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<JournalStackParamList, "JournalList">,
  CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList>,
    NativeStackNavigationProp<TradesStackParamList>
  >
>;

// Theme colors
const COLORS = {
  background: "#0F172A",
  secondary: "#1E293B",
  accent: "#3B82F6",
  border: "#334155",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  error: "#F87171",
};

export function JournalListScreen(): React.JSX.Element {
  const navigation = useNavigation<JournalListScreenNavigationProp>();
  const { data: journals = [], isLoading, error, refetch } = useJournals();
  const { data: availableTags = [] } = useJournalTags();

  // State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [plType, setPlType] = useState<"all" | "fifo" | "perPosition">("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [refreshing, setRefreshing] = useState(false);

  // Filter and sort journals
  const filteredJournals = useMemo(() => {
    let filtered = journals;

    // Search filter
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (j) =>
          j.journalText?.toLowerCase().includes(lowerCaseSearch) ||
          j.symbol?.toLowerCase().includes(lowerCaseSearch) ||
          j.tags?.some((tag) => tag.toLowerCase().includes(lowerCaseSearch)) ||
          j.tradeId?.toLowerCase().includes(lowerCaseSearch)
      );
    }

    // Tag filter
    if (selectedTag) {
      filtered = filtered.filter((j) => j.tags?.includes(selectedTag));
    }

    // P&L type filter
    if (plType !== "all") {
      filtered = filtered.filter((j) => j.calculationMethod === plType);
    }

    // Sort by date
    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.exitDate || a.updatedAt || 0).getTime();
      const dateB = new Date(b.exitDate || b.updatedAt || 0).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });
  }, [journals, searchTerm, selectedTag, plType, sortOrder]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  // Navigate to position details
  const handleNavigateToDetails = useCallback(
    (journal: TradeJournal) => {
      const tradeId = journal.rawTradeId || journal.tradeId;
      if (tradeId) {
        navigation.navigate("TradesTab", {
          screen: "PositionDetails",
          params: { positionId: tradeId, tradeId },
        });
      }
    },
    [navigation]
  );

  // Cycle through available tags
  const handleTagCycle = useCallback(() => {
    if (!availableTags || availableTags.length === 0) return;
    if (selectedTag === null) {
      setSelectedTag(availableTags[0]);
    } else {
      const currentIndex = availableTags.indexOf(selectedTag);
      if (currentIndex === availableTags.length - 1) {
        setSelectedTag(null);
      } else {
        setSelectedTag(availableTags[currentIndex + 1]);
      }
    }
  }, [availableTags, selectedTag]);

  // Toggle sort order
  const toggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  }, []);

  // Render journal card item
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<TradeJournal>) => (
      <View style={styles.cardWrapper}>
        <JournalCard
          journal={item}
          isExpanded={false}
          onClick={() => handleNavigateToDetails(item)}
          tradePL={
            item.tradePl !== undefined && item.tradeCommission !== undefined
              ? { pl: item.tradePl, commission: item.tradeCommission }
              : undefined
          }
        />
      </View>
    ),
    [handleNavigateToDetails],
  );

  // Key extractor
  const keyExtractor = useCallback((item: TradeJournal) => item.tradeId, []);

  // Get item layout for optimized scrolling
  const getItemLayout = useCallback(
    (_data: ArrayLike<TradeJournal> | null | undefined, index: number) => ({
      length: 192, // Card height (180) + wrapper margin (12)
      offset: 192 * index,
      index,
    }),
    [],
  );

  // Loading state
  if (isLoading && !refreshing && journals.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading journals...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Failed to load journals.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // List header component
  const ListHeader = () => (
    <View>
      {/* Title */}
      <View style={styles.header}>
        <Text style={styles.title}>Journal</Text>
        <Text style={styles.subtitle}>Review your thoughts and performance</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <Search color={COLORS.textMuted} size={20} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by symbol, tag, or note..."
          placeholderTextColor={COLORS.textMuted}
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
        {searchTerm.length > 0 && (
          <TouchableOpacity onPress={() => setSearchTerm("")}>
            <XCircle color={COLORS.textMuted} size={20} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {/* Tag filter */}
        <TouchableOpacity
          style={[styles.filterButton, selectedTag ? styles.filterButtonActive : null]}
          onPress={handleTagCycle}
          onLongPress={() => setSelectedTag(null)}
        >
          <ChevronDown color={selectedTag ? COLORS.accent : COLORS.textPrimary} size={16} />
          <Text
            style={[styles.filterButtonText, selectedTag ? styles.filterButtonTextActive : null]}
          >
            {selectedTag || "All Tags"}
          </Text>
        </TouchableOpacity>

        {/* P&L type segmented control */}
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[styles.segment, plType === "all" && styles.activeSegment]}
            onPress={() => setPlType("all")}
          >
            <Text style={[styles.segmentText, plType === "all" && styles.activeSegmentText]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segment, plType === "fifo" && styles.activeSegment]}
            onPress={() => setPlType("fifo")}
          >
            <Text style={[styles.segmentText, plType === "fifo" && styles.activeSegmentText]}>
              FIFO
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segment, plType === "perPosition" && styles.activeSegment]}
            onPress={() => setPlType("perPosition")}
          >
            <Text
              style={[styles.segmentText, plType === "perPosition" && styles.activeSegmentText]}
            >
              Positional
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sort toggle */}
        <TouchableOpacity style={styles.sortButton} onPress={toggleSortOrder}>
          {sortOrder === "desc" ? (
            <ArrowDown color={COLORS.textPrimary} size={18} />
          ) : (
            <ArrowUp color={COLORS.textPrimary} size={18} />
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* List header with count */}
      {filteredJournals.length > 0 && (
        <View style={styles.listHeaderRow}>
          <Text style={styles.countText}>
            {filteredJournals.length} {filteredJournals.length === 1 ? "journal" : "journals"}
          </Text>
          <Text style={styles.sortLabel}>
            {sortOrder === "desc" ? "Newest first" : "Oldest first"}
          </Text>
        </View>
      )}
    </View>
  );

  // Empty state component
  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No journals found.</Text>
      <Text style={styles.emptySubText}>Add a journal from a position to see it here.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <FlatList
        data={filteredJournals}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        getItemLayout={getItemLayout}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
            progressBackgroundColor={COLORS.secondary}
          />
        }
        contentContainerStyle={styles.listContentContainer}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  activeSegment: {
    backgroundColor: COLORS.accent,
    borderRadius: 7,
  },
  activeSegmentText: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  countText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 48,
  },
  emptySubText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  emptyText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 16,
    marginBottom: 16,
    textAlign: "center",
  },
  filterButton: {
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterButtonActive: {
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderColor: COLORS.accent,
  },
  filterButtonText: {
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: COLORS.accent,
  },
  filterRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  header: {
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  listContentContainer: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  listHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  searchContainer: {
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
  },
  searchInput: {
    color: COLORS.textPrimary,
    flex: 1,
    fontSize: 16,
    height: 44,
    marginLeft: 8,
  },
  segment: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  segmentText: {
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  segmentedControl: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
  },
  sortButton: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
  },
  sortLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
});

export default JournalListScreen;
