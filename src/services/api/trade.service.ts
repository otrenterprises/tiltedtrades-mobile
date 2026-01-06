/**
 * @file Trade Service - AWS API Gateway Implementation
 *
 * Fetches executions, matched trades, and stats from AWS API Gateway.
 * Server handles all trade matching (FIFO and Per Position) and statistics calculation.
 */

import { apiClient } from "./client";
import {
  TradingExecution,
  MatchedTrade,
  TradingStats,
  TradeQueryParams,
  ExecutionQueryParams,
  StatsQueryParams,
  ExecutionsResponse,
  TradesResponse,
} from "@/types/api/trade.types";

/**
 * API Endpoints - :userId is replaced by the API client interceptor
 */
const ENDPOINTS = {
  executions: "/api/users/:userId/executions",
  trades: "/api/users/:userId/trades",
  stats: "/api/users/:userId/stats",
};

/**
 * Trade service for fetching executions, trades, and stats from the API.
 * All userId placeholders are automatically replaced by the API client.
 */
export const tradeService = {
  /**
   * Fetch trading executions from API
   * @param params - Optional query parameters for filtering executions
   * @returns Promise resolving to array of trading executions
   */
  async getExecutions(params?: ExecutionQueryParams): Promise<TradingExecution[]> {
    console.log("API: getExecutions called", params);

    const queryParams: Record<string, string> = {};
    if (params?.startDate) queryParams.startDate = params.startDate;
    if (params?.endDate) queryParams.endDate = params.endDate;
    if (params?.symbol) queryParams.symbol = params.symbol;
    if (params?.limit) queryParams.limit = String(params.limit);
    if (params?.nextToken) queryParams.nextToken = params.nextToken;

    const response = await apiClient.get<ExecutionsResponse | TradingExecution[]>(
      ENDPOINTS.executions,
      Object.keys(queryParams).length > 0 ? queryParams : undefined,
    );

    // Handle both array response and wrapped response
    if (Array.isArray(response)) {
      return response;
    }
    return response.executions || [];
  },

  /**
   * Fetch matched trades from API
   * Server returns pre-calculated trades (FIFO or Per Position)
   * @param params - Optional query parameters for filtering trades
   * @returns Promise resolving to object with trades array and total count
   */
  async getTrades(params?: TradeQueryParams): Promise<{ trades: MatchedTrade[]; total: number }> {
    // Normalize calculation method parameter
    const method = params?.method || params?.calculationMethod || "fifo";
    console.log("API: getTrades called", { method, ...params });

    const queryParams: Record<string, string> = {
      method: method,
    };
    if (params?.symbol) queryParams.symbol = params.symbol;
    if (params?.startDate) queryParams.startDate = params.startDate;
    if (params?.endDate) queryParams.endDate = params.endDate;
    if (params?.limit) queryParams.limit = String(params.limit);
    if (params?.nextToken) queryParams.nextToken = params.nextToken;

    const response = await apiClient.get<TradesResponse | MatchedTrade[]>(
      ENDPOINTS.trades,
      queryParams,
    );

    // Handle both array response and wrapped response
    if (Array.isArray(response)) {
      // Apply client-side offset/limit if needed (API may not support these)
      let trades = response;
      if (params?.offset) {
        trades = trades.slice(params.offset);
      }
      if (params?.limit) {
        trades = trades.slice(0, params.limit);
      }
      return { trades, total: response.length };
    }

    return {
      trades: response.trades || [],
      total: response.total || response.trades?.length || 0,
    };
  },

  /**
   * Fetch trading statistics from API
   * Server returns pre-calculated stats
   * @param params - Optional query parameters (period)
   * @returns Promise resolving to trading stats or null if not found
   */
  async getStats(params?: StatsQueryParams): Promise<TradingStats | null> {
    const period = params?.period || "ALL";
    console.log("API: getStats called", { period });

    try {
      const response = await apiClient.get<TradingStats>(ENDPOINTS.stats, {
        period,
      });
      return response;
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      // 404 is expected for new users with no data - don't log as error
      if (err?.status === 404 || err?.message?.includes("not found")) {
        console.log("No stats found (new user or no trades)");
      } else {
        console.error("Error fetching stats:", error);
      }
      return null;
    }
  },

  /**
   * Fetch a single trade by ID
   * @param tradeId - The trade ID to find
   * @param calculationMethod - The calculation method ('fifo' or 'perPosition')
   * @returns Promise resolving to the matched trade or null if not found
   */
  async getTradeById(
    tradeId: string,
    calculationMethod: "fifo" | "perPosition" = "fifo",
  ): Promise<MatchedTrade | null> {
    console.log("API: getTradeById called (will call getTrades internally)", {
      tradeId,
      calculationMethod,
    });

    try {
      // Fetch all trades and find by ID (API may not have single trade endpoint)
      const result = await this.getTrades({ method: calculationMethod });
      const trade = result.trades.find(
        (t) => t.tradeId === tradeId || t.calculationMethod_tradeId.includes(tradeId),
      );
      return trade || null;
    } catch (error) {
      console.error("Error finding trade:", error);
      return null;
    }
  },

  /**
   * Fetch all trades (handles pagination if needed)
   * @param params - Optional query parameters (excluding nextToken for pagination)
   * @returns Promise resolving to object with all trades and total count
   */
  async getAllTrades(
    params?: Omit<TradeQueryParams, "nextToken">,
  ): Promise<{ trades: MatchedTrade[]; total: number }> {
    // For now, just call getTrades without pagination limits
    return await this.getTrades({
      ...params,
      limit: undefined,
      offset: undefined,
    });
  },

  /**
   * Fetch trades by date range
   * @param startDate - Start date (string YYYY-MM-DD or Date object)
   * @param endDate - End date (string YYYY-MM-DD or Date object)
   * @param params - Additional optional query parameters
   * @returns Promise resolving to object with trades and total count
   */
  async getTradesByDateRange(
    startDate: string | Date,
    endDate: string | Date,
    params?: Omit<TradeQueryParams, "startDate" | "endDate">,
  ): Promise<{ trades: MatchedTrade[]; total: number }> {
    const start = typeof startDate === "string" ? startDate : startDate.toISOString().split("T")[0];
    const end = typeof endDate === "string" ? endDate : endDate.toISOString().split("T")[0];

    return await this.getTrades({
      ...params,
      startDate: start,
      endDate: end,
    });
  },

  /**
   * Fetch trades by symbol
   * @param symbol - The trading symbol to filter by
   * @param params - Additional optional query parameters
   * @returns Promise resolving to object with trades and total count
   */
  async getTradesBySymbol(
    symbol: string,
    params?: Omit<TradeQueryParams, "symbol">,
  ): Promise<{ trades: MatchedTrade[]; total: number }> {
    return await this.getTrades({
      ...params,
      symbol,
    });
  },
};

export default tradeService;
