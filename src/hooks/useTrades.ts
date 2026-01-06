/**
 * useTrades Hook
 * React Query hooks for trade data fetching from AWS API
 * React Native version for TiltedTrades Mobile
 */

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tradeService } from "@/services/api/trade.service";
import { useAuth } from "@/contexts/AuthContext";
import type {
  Trade,
  MatchedTrade,
  TradeQueryParams,
  StatsQueryParams,
  TradingStats,
} from "@/types/api/trade.types";

export type { Trade };

// ============================================================================
// Transform Function
// ============================================================================

/**
 * Transform API MatchedTrade to component Trade format
 */
function transformToTrade(apiTrade: MatchedTrade): Trade {
  return {
    id: apiTrade.tradeId || apiTrade.calculationMethod_tradeId,
    symbol: apiTrade.symbol,
    side: apiTrade.side.toLowerCase() as "long" | "short",
    entryDate: new Date(apiTrade.entryDate),
    exitDate: apiTrade.exitDate ? new Date(apiTrade.exitDate) : null,
    tradingDay: apiTrade.tradingDay ?? "",
    entryPrice: apiTrade.entryPrice,
    exitPrice: apiTrade.exitPrice ?? null,
    quantity: apiTrade.quantity,
    pl: apiTrade.pl,
    plPercent: apiTrade.plPercent ?? null,
    duration: apiTrade.duration ?? null,
    executions: [], // executions are not typically fetched with trades list
    commission: apiTrade.commission,
    originalCommission: apiTrade.originalCommission,
    status: "closed", // Matched trades are always closed
    hasCommissionOverride: apiTrade.hasCommissionOverride,
    hasJournal: apiTrade.hasJournal,
    broker: apiTrade.broker,
    account: apiTrade.account,
    mappingId: apiTrade.mappingId,
    brokerTag: apiTrade.brokerTag,
    accountTags: apiTrade.accountTags,
    entryCount: apiTrade.entryCount,
    exitCount: apiTrade.exitCount,
    fifoTradeCount: apiTrade.fifoTradeCount,
    isPartiallyOpen: apiTrade.isPartiallyOpen,
    positionId: apiTrade.positionId,
  };
}

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to fetch matched trades
 * Only runs when user is authenticated
 */
export const useTrades = (params?: TradeQueryParams) => {
  const { isAuthenticated, user } = useAuth();

  // Normalize params: convert calculationMethod to method for consistent cache keys
  const method = params?.method || params?.calculationMethod || "fifo";

  // Create a stable query key
  const hasAdditionalParams =
    params?.symbol ||
    params?.startDate ||
    params?.endDate ||
    params?.limit ||
    params?.offset ||
    params?.nextToken;

  const queryKey: readonly unknown[] = hasAdditionalParams
    ? ["trades", { method, ...params, calculationMethod: undefined }]
    : ["trades", { method }];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const result = await tradeService.getTrades({ method, ...params });
      return {
        trades: result.trades.map(transformToTrade),
        total: result.total,
      };
    },
    staleTime: Infinity, // Never stale - updated via file upload invalidation
    gcTime: 24 * 60 * 60 * 1000, // Keep in memory for 24h
    enabled: isAuthenticated && !!user,
  });
};

/**
 * Hook to fetch trading stats from API
 * Only runs when user is authenticated
 */
export const useStats = (params?: StatsQueryParams) => {
  const { isAuthenticated, user } = useAuth();

  type StatsType = TradingStats | null;

  return useQuery({
    queryKey: ["stats", params],
    queryFn: async (): Promise<StatsType> => {
      return tradeService.getStats(params);
    },
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    enabled: isAuthenticated && !!user,
  });
};

/**
 * Hook to fetch all trades (handles pagination)
 * Only runs when user is authenticated
 */
export const useAllTrades = (params?: Omit<TradeQueryParams, "nextToken">) => {
  const { isAuthenticated, user } = useAuth();

  return useQuery({
    queryKey: ["allTrades", params],
    queryFn: async () => {
      const result = await tradeService.getAllTrades(params);
      return {
        trades: result.trades.map(transformToTrade),
        total: result.total,
      };
    },
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    enabled: isAuthenticated && !!user,
  });
};

/**
 * Hook to fetch a single trade by ID
 */
export const useTrade = (tradeId: string, calculationMethod: "fifo" | "perPosition" = "fifo") => {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["trade", tradeId, calculationMethod],
    queryFn: async () => {
      const apiTrade = await tradeService.getTradeById(tradeId, calculationMethod);
      if (!apiTrade) {
        return null;
      }
      return transformToTrade(apiTrade);
    },
    enabled: isAuthenticated && !!user && !!tradeId,
    // Use cached trades list as initial data to avoid API call
    initialData: () => {
      const cachedData = queryClient.getQueryData<{
        trades: Trade[];
        total: number;
      }>(["trades", { method: calculationMethod }]);
      if (cachedData?.trades) {
        let trade = cachedData.trades.find((t) => t.id === tradeId);
        if (!trade && calculationMethod === "perPosition") {
          trade = cachedData.trades.find((t) => t.positionId === tradeId);
        }
        return trade ?? undefined;
      }
      return undefined;
    },
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
  });
};

/**
 * Hook to invalidate trade queries
 */
export const useInvalidateTrades = () => {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: ["trades"] });
      queryClient.invalidateQueries({ queryKey: ["allTrades"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
    invalidateBySymbol: (symbol: string) => {
      queryClient.invalidateQueries({ queryKey: ["trades", "symbol", symbol] });
    },
    invalidateSingle: (tradeId: string) => {
      queryClient.invalidateQueries({ queryKey: ["trade", tradeId] });
    },
  };
};
