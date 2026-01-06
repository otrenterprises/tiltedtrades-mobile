/**
 * @file useJournal Hook
 * Provides data fetching and mutations for trade journals using TanStack Query.
 * React Native version for TiltedTrades Mobile.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { journalService } from "@/services/api/journal.service";
import { useAuth } from "@/contexts/AuthContext";
import type {
  TradeJournal,
  JournalQueryParams,
  CreateJournalRequest,
  UpdateJournalRequest,
  ExecutionNote,
} from "@/types/api/journal.types";

// ============================================================================
// Query Keys
// ============================================================================

/**
 * Query keys for journal-related queries
 * Include calculationMethod to differentiate FIFO vs perPosition journals
 */
const QUERY_KEYS = {
  journal: (userId: string, tradeId: string, calculationMethod?: "fifo" | "perPosition") =>
    ["journal", userId, tradeId, calculationMethod || "fifo"] as const,
  journals: (userId: string, params?: JournalQueryParams) => ["journals", userId, params] as const,
  journalsByTag: (userId: string, tag: string) => ["journals", userId, "tag", tag] as const,
  journalsByDateRange: (userId: string, startDate: string, endDate: string) =>
    ["journals", userId, "range", startDate, endDate] as const,
  journalTags: (userId: string) => ["journalTags", userId] as const,
};

// ============================================================================
// Query Hooks
// ============================================================================

/**
 * Hook to fetch a single trade journal
 * @param tradeId - The trade ID to fetch the journal for
 * @param calculationMethod - 'fifo' or 'perPosition' to fetch the correct journal
 * @param includeChildren - If true, also fetch child trade journals (for position journals)
 */
export function useJournal(
  tradeId: string,
  calculationMethod?: "fifo" | "perPosition",
  includeChildren?: boolean,
) {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useQuery({
    queryKey: [...QUERY_KEYS.journal(userId, tradeId, calculationMethod), includeChildren],
    queryFn: async () => {
      // Must fetch fresh to get children - skip cache
      if (includeChildren) {
        return journalService.getJournal(tradeId, calculationMethod, includeChildren);
      }

      // Check individual journal cache first
      const individualCacheKey = [
        "journal",
        userId,
        tradeId,
        calculationMethod || "fifo",
        undefined,
      ];
      const cachedIndividual = queryClient.getQueryData<TradeJournal>(individualCacheKey);
      if (cachedIndividual) {
        return cachedIndividual;
      }

      // Fall back to journals list cache
      const cachedJournals = queryClient.getQueryData<TradeJournal[]>([
        "journals",
        userId,
        undefined,
      ]);
      if (cachedJournals) {
        const journal = cachedJournals.find(
          (j) => j.rawTradeId === tradeId || j.tradeId === tradeId,
        );
        if (journal) return journal;
      }

      // No cached data found, fetch from API
      return journalService.getJournal(tradeId, calculationMethod, includeChildren);
    },
    enabled: isAuthenticated && !!user && !!tradeId,
    staleTime: Infinity, // Never stale - updated via mutations
    gcTime: 24 * 60 * 60 * 1000, // Keep in memory for 24h
    retry: 1,
    refetchOnMount: false, // Don't refetch if we have cached data
  });
}

/**
 * Hook to fetch all journals for a user
 * Uses cached data when available
 * @param params - Optional query parameters for filtering
 */
export function useJournals(params?: JournalQueryParams) {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useQuery({
    queryKey: QUERY_KEYS.journals(userId, params),
    queryFn: async () => {
      // Cache-first pattern: Check cache inside queryFn
      if (!params) {
        const cached = queryClient.getQueryData<TradeJournal[]>(["journals", userId, undefined]);
        if (cached) {
          console.log("useJournals queryFn returning cached data:", cached.length, "journals");
          return cached;
        }
      }

      console.log("useJournals fetching from API");
      return journalService.getJournals(params);
    },
    // Use cached data as initial value (prevents API call on mount)
    initialData: () => {
      // Only use cache for unfiltered queries (no params)
      if (params) return undefined;
      return queryClient.getQueryData<TradeJournal[]>(["journals", userId, undefined]);
    },
    initialDataUpdatedAt: () => {
      if (params) return undefined;
      const state = queryClient.getQueryState(["journals", userId, undefined]);
      return state?.dataUpdatedAt;
    },
    enabled: isAuthenticated && !!user,
    staleTime: Infinity, // Never stale - updated via mutations
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Hook to search journals by tag
 * @param tag - The tag to search for
 * @param enabled - Whether the query should run (default: true)
 */
export function useJournalsByTag(tag: string, enabled = true) {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.userId || "";

  return useQuery({
    queryKey: QUERY_KEYS.journalsByTag(userId, tag),
    queryFn: () => journalService.searchByTag(tag),
    enabled: isAuthenticated && !!user && !!tag && enabled,
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Hook to fetch journals within a date range
 * @param startDate - Start date (YYYY-MM-DD)
 * @param endDate - End date (YYYY-MM-DD)
 * @param enabled - Whether the query should run (default: true)
 */
export function useJournalsByDateRange(startDate: string, endDate: string, enabled = true) {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.userId || "";

  return useQuery({
    queryKey: QUERY_KEYS.journalsByDateRange(userId, startDate, endDate),
    queryFn: () => journalService.getJournalsByDateRange(startDate, endDate),
    enabled: isAuthenticated && !!user && !!startDate && !!endDate && enabled,
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Hook to get all unique tags used in journals
 */
export function useJournalTags() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useQuery({
    queryKey: QUERY_KEYS.journalTags(userId),
    queryFn: () => {
      console.log("useJournalTags fetching from API");
      return journalService.getAllTags();
    },
    // Use cached data as initial value
    initialData: () => {
      const cached = queryClient.getQueryData<string[]>(["journalTags", userId]);
      if (cached) {
        console.log("useJournalTags using cached data:", cached.length, "tags");
      }
      return cached;
    },
    initialDataUpdatedAt: () => {
      const state = queryClient.getQueryState(["journalTags", userId]);
      return state?.dataUpdatedAt;
    },
    enabled: isAuthenticated && !!user,
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Variables for the save journal mutation
 */
interface SaveJournalVariables {
  tradeId: string;
  journalText?: string;
  tags?: string[];
  symbol?: string;
  exitDate?: string;
  calculationMethod?: "fifo" | "perPosition";
  executionNotes?: ExecutionNote[];
  // Broker/account fields (for filtering and deletion)
  broker?: string;
  account?: string;
  mappingId?: string;
  // Trade summary fields (denormalized for display)
  tradePl?: number;
  tradeCommission?: number;
  tradeSide?: "Long" | "Short";
  tradeQuantity?: number;
  fifoTradeCount?: number;
  // Hierarchical journal support
  parentPositionId?: string;
}

/**
 * Hook to save/update a journal
 * Handles cache invalidation and optimistic updates
 */
export function useSaveJournal() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useMutation({
    mutationFn: (variables: SaveJournalVariables) => {
      const data: CreateJournalRequest | UpdateJournalRequest = {
        journalText: variables.journalText,
        tags: variables.tags,
        symbol: variables.symbol,
        exitDate: variables.exitDate,
        calculationMethod: variables.calculationMethod,
        executionNotes: variables.executionNotes,
        broker: variables.broker,
        account: variables.account,
        mappingId: variables.mappingId,
        tradePl: variables.tradePl,
        tradeCommission: variables.tradeCommission,
        tradeSide: variables.tradeSide,
        tradeQuantity: variables.tradeQuantity,
        fifoTradeCount: variables.fifoTradeCount,
        parentPositionId: variables.parentPositionId,
      };
      return journalService.saveJournal(variables.tradeId, data);
    },
    onSuccess: (savedJournal, variables) => {
      // Merge saved journal with variables to ensure all denormalized fields are present
      const completeJournal: TradeJournal = {
        ...savedJournal,
        // Ensure rawTradeId is set for cache lookup
        rawTradeId: savedJournal.rawTradeId || variables.tradeId,
        // Ensure required fields have values
        symbol: savedJournal.symbol || variables.symbol || "Unknown",
        exitDate: savedJournal.exitDate || variables.exitDate || new Date().toISOString(),
        // Override optional fields with variables as fallback
        tradePl: savedJournal.tradePl ?? variables.tradePl,
        tradeCommission: savedJournal.tradeCommission ?? variables.tradeCommission,
        tradeSide: savedJournal.tradeSide ?? variables.tradeSide,
        tradeQuantity: savedJournal.tradeQuantity ?? variables.tradeQuantity,
        fifoTradeCount: savedJournal.fifoTradeCount ?? variables.fifoTradeCount,
        broker: savedJournal.broker ?? variables.broker,
        account: savedJournal.account ?? variables.account,
        mappingId: savedJournal.mappingId ?? variables.mappingId,
      };

      // Set individual journal cache directly for immediate availability
      const journalCacheKey = [
        "journal",
        userId,
        variables.tradeId,
        variables.calculationMethod || "fifo",
        undefined,
      ];
      queryClient.setQueryData(journalCacheKey, completeJournal);
      console.log("Individual journal cache set:", journalCacheKey);

      // Invalidate any other variants
      queryClient.invalidateQueries({
        queryKey: ["journal", userId, variables.tradeId],
        exact: false,
      });

      // Update the journals list cache directly (add or update)
      const journalsKey = ["journals", userId, undefined];
      const cachedJournals = queryClient.getQueryData<TradeJournal[]>(journalsKey) || [];
      const existingIndex = cachedJournals.findIndex(
        (j) => j.rawTradeId === variables.tradeId || j.tradeId === variables.tradeId,
      );
      if (existingIndex >= 0) {
        // Update existing journal
        const updated = [...cachedJournals];
        updated[existingIndex] = completeJournal;
        queryClient.setQueryData(journalsKey, updated);
      } else {
        // Add new journal
        queryClient.setQueryData(journalsKey, [...cachedJournals, completeJournal]);
      }
      console.log(
        "Journal list cache updated:",
        cachedJournals.length + (existingIndex >= 0 ? 0 : 1),
        "journals",
      );

      // Update hasJournal flag in trades cache
      const allTradesCaches = queryClient.getQueriesData<{
        trades: unknown[];
        total: number;
      }>({
        queryKey: ["trades"],
      });
      for (const [queryKey, cachedData] of allTradesCaches) {
        if (cachedData?.trades) {
          const trades = cachedData.trades as {
            id: string;
            hasJournal?: boolean;
          }[];
          const tradeIndex = trades.findIndex((t) => t.id === variables.tradeId);
          if (tradeIndex >= 0) {
            const updated = { ...cachedData };
            updated.trades = [...trades];
            (updated.trades as { id: string; hasJournal?: boolean }[])[tradeIndex] = {
              ...trades[tradeIndex],
              hasJournal: true,
            };
            queryClient.setQueryData(queryKey, updated);
            console.log("Updated hasJournal flag for trade in cache:", queryKey);
          }
        }
      }

      // Update journalTags cache with any new tags from this save
      const allNewTags: string[] = [];
      if (variables.tags?.length) {
        allNewTags.push(...variables.tags);
      }
      // Also include tags from execution notes if present
      if (variables.executionNotes?.length) {
        variables.executionNotes.forEach((note) => {
          if (note.tags?.length) {
            allNewTags.push(...note.tags);
          }
        });
      }
      if (allNewTags.length > 0) {
        // Update local cache immediately
        const tagsKey = ["journalTags", userId];
        const cachedTags = queryClient.getQueryData<string[]>(tagsKey) || [];
        const tagSet = new Set([...cachedTags, ...allNewTags]);
        const updatedTags = Array.from(tagSet).sort();
        queryClient.setQueryData(tagsKey, updatedTags);
        console.log("Updated journalTags cache with new tags:", allNewTags);

        // Also persist to dedicated journal-tags endpoint for reliable storage
        journalService
          .addJournalTags(allNewTags)
          .then((persistedTags) => {
            if (persistedTags.length > 0) {
              queryClient.setQueryData(tagsKey, persistedTags);
              console.log("Tags persisted to backend:", persistedTags.length, "total");
            }
          })
          .catch((err) => console.error("Failed to persist tags:", err));
      }

      // Invalidate filtered journal caches (tag and date range queries)
      queryClient.invalidateQueries({
        queryKey: ["journals", userId, "tag"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["journals", userId, "range"],
        exact: false,
      });
    },
    onError: (error: Error) => {
      console.error("Failed to save journal:", error);
    },
  });
}

/**
 * Variables for the delete journal mutation
 */
interface DeleteJournalVariables {
  tradeId: string;
  calculationMethod?: "fifo" | "perPosition";
  deleteCommissionOverride?: boolean;
}

/**
 * Hook to delete a journal
 * Handles cache invalidation
 */
export function useDeleteJournal() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useMutation({
    mutationFn: (variables: DeleteJournalVariables) =>
      journalService.deleteJournal(
        variables.tradeId,
        variables.calculationMethod,
        variables.deleteCommissionOverride,
      ),
    onSuccess: (_, variables) => {
      // Remove from individual journal cache
      queryClient.removeQueries({
        queryKey: QUERY_KEYS.journal(userId, variables.tradeId, variables.calculationMethod),
      });

      // Remove from journals list cache directly
      const journalsKey = ["journals", userId, undefined];
      const cachedJournals = queryClient.getQueryData<TradeJournal[]>(journalsKey);
      if (cachedJournals) {
        const filtered = cachedJournals.filter((j) => {
          // Check rawTradeId if it exists
          if (j.rawTradeId === variables.tradeId) return false;
          // Check tradeId directly
          if (j.tradeId === variables.tradeId) return false;
          // Also check tradeId with prefix stripped (format: method#rawId)
          const strippedTradeId = j.tradeId?.replace(/^(fifo|perPosition)#/, "");
          if (strippedTradeId === variables.tradeId) return false;
          return true;
        });
        queryClient.setQueryData(journalsKey, filtered);
        console.log("Journal removed from cache");
      }

      // Update the trade's hasJournal and hasCommissionOverride flags in trades cache
      const allTradesCaches = queryClient.getQueriesData<{
        trades: unknown[];
        total: number;
      }>({
        queryKey: ["trades"],
      });
      for (const [queryKey, cachedData] of allTradesCaches) {
        if (cachedData?.trades) {
          const trades = cachedData.trades as {
            id: string;
            hasJournal?: boolean;
            hasCommissionOverride?: boolean;
          }[];
          const tradeIndex = trades.findIndex((t) => t.id === variables.tradeId);
          if (tradeIndex >= 0) {
            const updated = { ...cachedData };
            updated.trades = [...trades];
            const tradeUpdate: {
              hasJournal: boolean;
              hasCommissionOverride?: boolean;
            } = {
              hasJournal: false,
            };
            // Also clear commission override flag if it was deleted
            if (variables.deleteCommissionOverride) {
              tradeUpdate.hasCommissionOverride = false;
            }
            (updated.trades as (typeof trades)[0][])[tradeIndex] = {
              ...trades[tradeIndex],
              ...tradeUpdate,
            };
            queryClient.setQueryData(queryKey, updated);
            console.log("Updated trade flags in cache:", queryKey);
          }
        }
      }

      // Invalidate filtered journal caches (tag and date range queries)
      queryClient.invalidateQueries({
        queryKey: ["journals", userId, "tag"],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["journals", userId, "range"],
        exact: false,
      });
    },
    onError: (error: Error) => {
      console.error("Failed to delete journal:", error);
    },
  });
}

/**
 * Variables for the delete chart mutation
 */
interface DeleteChartVariables {
  tradeId: string;
  chartId: string;
  calculationMethod?: "fifo" | "perPosition";
}

/**
 * Hook to delete a chart from a journal
 */
export function useDeleteChart() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return useMutation({
    mutationFn: (variables: DeleteChartVariables) =>
      journalService.deleteChart(variables.tradeId, variables.chartId, variables.calculationMethod),
    onSuccess: (_, variables) => {
      // Invalidate journal query to refresh chart list
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.journal(userId, variables.tradeId, variables.calculationMethod),
      });

      // Also invalidate all journals for this user
      queryClient.invalidateQueries({
        queryKey: ["journals", userId],
        exact: false,
      });

      console.log("Chart deleted successfully");
    },
    onError: (error: Error) => {
      console.error("Failed to delete chart:", error);
    },
  });
}

/**
 * Hook to invalidate journal-related queries
 * Useful after file uploads or other operations that affect journal data
 */
export function useInvalidateJournals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.userId || "";

  return {
    /**
     * Invalidate all journal queries
     */
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
      queryClient.invalidateQueries({ queryKey: ["journal"] });
      queryClient.invalidateQueries({ queryKey: ["journalTags"] });
    },
    /**
     * Invalidate a specific journal
     */
    invalidateJournal: (tradeId: string, calculationMethod?: "fifo" | "perPosition") => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.journal(userId, tradeId, calculationMethod),
      });
    },
    /**
     * Invalidate journals list
     */
    invalidateJournals: () => {
      queryClient.invalidateQueries({ queryKey: ["journals", userId] });
    },
    /**
     * Invalidate journal tags
     */
    invalidateTags: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.journalTags(userId),
      });
    },
  };
}

// Re-export types for convenience
export type { TradeJournal, JournalQueryParams, ChartReference } from "@/types/api/journal.types";
