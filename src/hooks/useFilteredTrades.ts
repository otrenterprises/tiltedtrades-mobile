/**
 * useFilteredTrades Hook
 * Wraps useTrades/useAllTrades and applies broker/account filtering
 * from FilterContext
 * React Native version for TiltedTrades Mobile
 */

import { useMemo } from "react";
import { useFilters } from "@/contexts/FilterContext";
import { useTrades, useAllTrades } from "./useTrades";
import type { Trade, TradeQueryParams } from "@/types/api/trade.types";

/**
 * Filter trades based on selected brokers and accounts
 */
function filterTrades(
  trades: Trade[],
  selectedBrokers: string[],
  selectedAccounts: string[],
): Trade[] {
  return trades.filter((trade) => {
    // If no brokers selected, show all brokers
    const brokerMatch =
      selectedBrokers.length === 0 || selectedBrokers.includes(trade.broker || "amp"); // Default to 'amp' for legacy data

    // If no accounts selected, show all accounts
    const accountMatch =
      selectedAccounts.length === 0 || selectedAccounts.includes(trade.account || "Default"); // Default to 'Default' for legacy data

    return brokerMatch && accountMatch;
  });
}

interface FilterOptions {
  /** If true, only filter by broker and ignore account selection */
  brokerOnly?: boolean;
}

/**
 * Hook that fetches trades and applies broker/account filtering
 * Use this instead of useTrades when you need filtering
 * @param params - Trade query parameters
 * @param options - Filter options (e.g., brokerOnly for Balance page)
 */
export function useFilteredTrades(params?: TradeQueryParams, options?: FilterOptions) {
  const { selectedBrokers, selectedAccounts, isLoading: filtersLoading } = useFilters();
  const tradesQuery = useTrades(params);

  const filteredData = useMemo(() => {
    if (!tradesQuery.data?.trades) {
      return { trades: [], total: 0 };
    }

    // If brokerOnly, pass empty array for accounts to skip account filtering
    const accountsToFilter = options?.brokerOnly ? [] : selectedAccounts;

    const filtered = filterTrades(tradesQuery.data.trades, selectedBrokers, accountsToFilter);

    return {
      trades: filtered,
      total: filtered.length,
    };
  }, [tradesQuery.data, selectedBrokers, selectedAccounts, options?.brokerOnly]);

  return {
    ...tradesQuery,
    data: filteredData,
    isLoading: tradesQuery.isLoading || filtersLoading,
  };
}

/**
 * Hook that fetches all trades and applies broker/account filtering
 * Use this instead of useAllTrades when you need filtering
 */
export function useFilteredAllTrades(params?: Omit<TradeQueryParams, "nextToken">) {
  const { selectedBrokers, selectedAccounts, isLoading: filtersLoading } = useFilters();
  const tradesQuery = useAllTrades(params);

  const filteredData = useMemo(() => {
    if (!tradesQuery.data?.trades) {
      return { trades: [], total: 0 };
    }

    const filtered = filterTrades(tradesQuery.data.trades, selectedBrokers, selectedAccounts);

    return {
      trades: filtered,
      total: filtered.length,
    };
  }, [tradesQuery.data, selectedBrokers, selectedAccounts]);

  return {
    ...tradesQuery,
    data: filteredData,
    isLoading: tradesQuery.isLoading || filtersLoading,
  };
}

/**
 * Utility to filter an array of trades based on current filter state
 * Useful for components that already have trade data and just need filtering
 */
export function useTradeFilter() {
  const { selectedBrokers, selectedAccounts } = useFilters();

  return useMemo(() => {
    return (trades: Trade[]) => filterTrades(trades, selectedBrokers, selectedAccounts);
  }, [selectedBrokers, selectedAccounts]);
}
