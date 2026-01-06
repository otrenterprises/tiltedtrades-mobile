/**
 * JournalCard - Journal entry card component for displaying journal entries in a list
 * Adapted from web version for React Native
 */

import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { TradeJournal } from "@/types/api/journal.types";

/**
 * Format a number as currency (USD)
 */
const formatCurrency = (value: number): string => {
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
};

/**
 * Format a date string to 'MMM dd, yyyy' format
 */
const formatDate = (date: string): string => {
  const d = new Date(date);
  const months = [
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
  const month = months[d.getMonth()];
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${month} ${day}, ${year}`;
};

export interface JournalCardProps {
  journal: TradeJournal;
  isExpanded: boolean;
  onClick: () => void;
  tradePL?: { pl: number; commission: number };
}

const JournalCardComponent: React.FC<JournalCardProps> = ({
  journal,
  isExpanded,
  onClick,
  tradePL,
}) => {
  const {
    symbol,
    calculationMethod,
    exitDate,
    updatedAt,
    journalText,
    tags = [],
    broker,
    account,
    chartReferences,
    fifoTradeCount,
    executionNotes,
  } = journal;

  // Combine and deduplicate tags from position and execution notes
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    // Add position-level tags
    tags?.forEach((tag) => tagSet.add(tag));
    // Add tags from execution notes
    executionNotes?.forEach((execNote) => {
      execNote.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [tags, executionNotes]);

  // Count trade journals (execution notes with content)
  const tradeJournalCount =
    executionNotes?.filter((note) => note.note || note.tags?.length)?.length || 0;

  // Use trade P&L from cache (preferred) or fallback to denormalized fields
  // Gross P&L = net P&L + commission (commission is negative, so we add abs)
  const grossPL = useMemo(() => {
    if (tradePL) {
      return tradePL.pl + Math.abs(tradePL.commission);
    }
    if (journal.tradePl !== undefined && journal.tradeCommission !== undefined) {
      return journal.tradePl + Math.abs(journal.tradeCommission);
    }
    return undefined;
  }, [tradePL, journal.tradePl, journal.tradeCommission]);

  const isProfit = grossPL !== undefined ? grossPL >= 0 : true;
  const plColor = isProfit ? styles.profit : styles.loss;

  const visibleTags = allTags.slice(0, 3);
  const remainingTags = allTags.length - visibleTags.length;

  const methodStyle = calculationMethod === "fifo" ? styles.fifoBadge : styles.positionalBadge;

  const tradeCount = fifoTradeCount && fifoTradeCount > 1 ? fifoTradeCount : undefined;
  const chartCount = chartReferences?.length ?? 0;

  // Determine display date
  const displayDate = exitDate || updatedAt;

  return (
    <TouchableOpacity onPress={onClick} activeOpacity={0.7}>
      <View style={[styles.card, isExpanded && styles.expandedCard]}>
        {/* Top Section: Symbol with badge and P&L */}
        <View style={styles.topSection}>
          <View style={styles.symbolContainer}>
            <Text style={styles.symbol}>{symbol || "Unknown Symbol"}</Text>
            {calculationMethod && (
              <View style={[styles.badge, methodStyle]}>
                <Text
                  style={[
                    styles.badgeText,
                    calculationMethod === "fifo"
                      ? styles.fifoBadgeText
                      : styles.positionalBadgeText,
                  ]}
                >
                  {calculationMethod === "fifo" ? "FIFO" : "Positional"}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.pnl, plColor]}>
            {grossPL !== undefined ? formatCurrency(grossPL) : "N/A"}
          </Text>
        </View>

        {/* Details Section: Date and Broker/Account */}
        <View style={styles.detailsSection}>
          <Text style={styles.secondaryText}>
            {displayDate ? formatDate(displayDate) : "No date"}
          </Text>
          {broker && (
            <View style={styles.brokerContainer}>
              <Text style={styles.mutedText}>{"\u2022"}</Text>
              <Text style={styles.secondaryText}>
                {broker}
                {account ? ` - ${account}` : ""}
              </Text>
            </View>
          )}
        </View>

        {/* Journal Preview */}
        {journalText ? (
          <Text style={styles.journalText} numberOfLines={3}>
            {journalText}
          </Text>
        ) : null}

        {/* Tags */}
        {allTags.length > 0 && (
          <View style={styles.tagsContainer}>
            {visibleTags.map((tag, index) => (
              <View key={tag + index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {remainingTags > 0 && <Text style={styles.moreTagsText}>+{remainingTags} more</Text>}
          </View>
        )}

        {/* Metadata Footer */}
        <View style={styles.footer}>
          <View style={styles.metadataContainer}>
            {tradeCount && (
              <Text style={styles.mutedText}>
                {tradeCount} Trade{tradeCount !== 1 ? "s" : ""}
              </Text>
            )}
            <Text style={styles.mutedText}>
              {chartCount} chart{chartCount !== 1 ? "s" : ""}
            </Text>
            {tradeJournalCount > 0 && (
              <Text style={styles.tradeJournalText}>
                {tradeJournalCount} Trade Journal
                {tradeJournalCount !== 1 ? "s" : ""}
              </Text>
            )}
          </View>
          <Text style={styles.viewDetailsLink}>View details {"\u2192"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "500",
  },
  brokerContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  card: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  detailsSection: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  expandedCard: {
    borderWidth: 2,
    borderColor: "#3B82F6",
    // Shadow for expanded state (iOS)
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    // Elevation for Android
    elevation: 8,
  },
  fifoBadge: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
  },
  fifoBadgeText: {
    color: "#3B82F6",
  },
  footer: {
    alignItems: "center",
    borderTopColor: "#334155",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  journalText: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  loss: {
    color: "#EF4444",
  },
  metadataContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  moreTagsText: {
    color: "#64748B",
    fontSize: 12,
  },
  mutedText: {
    color: "#64748B",
    fontSize: 12,
  },
  pnl: {
    fontFamily: "monospace",
    fontSize: 16,
    fontWeight: "600",
  },
  positionalBadge: {
    backgroundColor: "rgba(139, 92, 246, 0.2)",
  },
  positionalBadgeText: {
    color: "#8B5CF6",
  },
  profit: {
    color: "#22C55E",
  },
  secondaryText: {
    color: "#94A3B8",
    fontSize: 14,
  },
  symbol: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "600",
  },
  symbolContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  tag: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagText: {
    color: "#3B82F6",
    fontSize: 12,
    fontWeight: "500",
  },
  tagsContainer: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  topSection: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  tradeJournalText: {
    color: "#3B82F6",
    fontSize: 12,
  },
  viewDetailsLink: {
    color: "#64748B",
    fontSize: 12,
  },
});

export const JournalCard = React.memo(JournalCardComponent);
export default JournalCard;
