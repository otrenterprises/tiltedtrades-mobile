/**
 * @fileoverview Trade API Types for TiltedTrades Mobile.
 * These types match the AWS DynamoDB schema for trading data and are used throughout the mobile application
 * for consistency and clarity in data structures related to trading executions, matched trades, and statistics.
 */

/**
 * @interface TradingExecution
 * @description Represents a single trading execution, matching the TradingExecutions DynamoDB table.
 * Partition Key: `userId`, Sort Key: `executionId`.
 */
export interface TradingExecution {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {string} executionId - The unique identifier for this trading execution.
   */
  executionId: string;
  /**
   * @property {string} DBKey - The original execution ID from the broker system.
   */
  DBKey: string; // Original execution ID from broker
  /**
   * @property {string} Symbol - The normalized symbol of the instrument traded (e.g., 'MES').
   */
  Symbol: string; // Normalized symbol (e.g., 'MES')
  /**
   * @property {'Long' | 'Short'} Side - The side of the trade: 'Long' for buying, 'Short' for selling.
   */
  Side: "Long" | "Short";
  /**
   * @property {number} Quantity - The number of units traded.
   */
  Quantity: number;
  /**
   * @property {number} ExecutionPrice - The price at which the execution occurred.
   */
  ExecutionPrice: number;
  /**
   * @property {number} Fees - Any fees associated with this execution. This value is typically negative (cost).
   */
  Fees: number; // Negative value (cost)
  /**
   * @property {string} TradingDay - The trading day in YYYY-MM-DD format.
   */
  TradingDay: string; // YYYY-MM-DD
  /**
   * @property {string} ExecutionTime - The exact time of execution in HH:MM:SS format.
   */
  ExecutionTime: string; // HH:MM:SS
  /**
   * @property {'Entry' | 'Exit'} Status - The status of the execution, indicating if it's an 'Entry' or 'Exit' to a position.
   */
  Status: "Entry" | "Exit";
  /**
   * @property {string} [uploadTimestamp] - Optional: Timestamp of when the execution data was uploaded.
   */
  uploadTimestamp?: string;
  /**
   * @property {string} [s3Key] - Optional: S3 key associated with the upload, if any.
   */
  s3Key?: string;
}

/**
 * @interface MatchedTrade
 * @description Represents a single matched trade, corresponding to the MatchedTrades DynamoDB table.
 * Partition Key: `userId`, Sort Key: `calculationMethod_tradeId`.
 */
export interface MatchedTrade {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {string} calculationMethod_tradeId - Composite sort key, e.g., 'fifo#entryId_exitId_index' or 'perPosition#sequenceId'.
   */
  calculationMethod_tradeId: string; // 'fifo#entryId_exitId_index' or 'perPosition#sequenceId'
  /**
   * @property {'fifo' | 'perPosition'} calculationMethod - The method used for trade calculation: 'fifo' (First-In, First-Out) or 'perPosition'.
   */
  calculationMethod: "fifo" | "perPosition";
  /**
   * @property {string} tradeId - The unique identifier for this matched trade.
   */
  tradeId: string;
  /**
   * @property {string} symbol - The symbol of the instrument traded.
   */
  symbol: string;
  /**
   * @property {'Long' | 'Short'} side - The side of the overall trade: 'Long' or 'Short'.
   */
  side: "Long" | "Short";
  /**
   * @property {string} entryDate - ISO timestamp for the trade's entry.
   */
  entryDate: string; // ISO timestamp
  /**
   * @property {string} exitDate - ISO timestamp for the trade's exit.
   */
  exitDate: string; // ISO timestamp
  /**
   * @property {string} [tradingDay] - Optional: Official trading day in YYYY-MM-DD format (may differ from calendar date for futures).
   */
  tradingDay?: string; // YYYY-MM-DD - Official trading day (may differ from calendar date for futures)
  /**
   * @property {number} entryPrice - The average entry price of the trade.
   */
  entryPrice: number;
  /**
   * @property {number} exitPrice - The average exit price of the trade.
   */
  exitPrice: number;
  /**
   * @property {number} quantity - The total quantity traded.
   */
  quantity: number;
  /**
   * @property {number} pl - The net Profit/Loss for the trade, including commission.
   */
  pl: number; // Net P&L (includes commission)
  /**
   * @property {number} plPercent - The percentage Profit/Loss for the trade.
   */
  plPercent: number;
  /**
   * @property {number} duration - The duration of the trade in minutes.
   */
  duration: number; // Minutes
  /**
   * @property {number} commission - The commission cost for the trade. This value is typically negative (cost). May include override.
   */
  commission: number; // Negative value (cost) - may include override
  /**
   * @property {number} [originalCommission] - Optional: Original commission before any override (only set when `hasCommissionOverride` is true).
   */
  originalCommission?: number; // Original commission before override (only set when hasCommissionOverride is true)
  /**
   * @property {'closed'} status - The status of the trade. Currently always 'closed' for matched trades.
   */
  status: "closed";
  /**
   * @property {string} [entryExecutionId] - Optional: The ID of the entry execution.
   */
  entryExecutionId?: string;
  /**
   * @property {string} [exitExecutionId] - Optional: The ID of the exit execution.
   */
  exitExecutionId?: string;
  /**
   * @property {boolean} [hasCommissionOverride] - Optional: Indicates if the commission value has been overridden.
   */
  hasCommissionOverride?: boolean;
  /**
   * @property {boolean} [hasJournal] - Optional: Indicates if a journal entry exists for this trade.
   */
  hasJournal?: boolean;
  /**
   * @property {string} [broker] - Optional: The name of the broker (e.g., 'Interactive Brokers').
   */
  broker?: string; // Broker name (for integrated: same as mappingId; for custom: user's broker name)
  /**
   * @property {string} [account] - Optional: Account identifier from upload or 'Default'.
   */
  account?: string; // Account identifier from upload or 'Default'
  /**
   * @property {string} [mappingId] - Optional: Normalized broker ID (e.g., 'amp-cqg', 'ninjatrader', 'generic').
   */
  mappingId?: string; // Normalized broker ID: 'amp-cqg', 'ninjatrader', 'generic'
  /**
   * @property {string} [brokerTag] - Optional: Broker classification (e.g., 'Personal', 'Prop Firm', 'Paper Trading').
   */
  brokerTag?: string; // Broker classification: 'Personal', 'Prop Firm', 'Paper Trading'
  /**
   * @property {string[]} [accountTags] - Optional: Up to 3 account tags for categorization.
   */
  accountTags?: string[]; // Up to 3 account tags
  /**
   * @property {number} [entryCount] - Optional: Number of entry executions aggregated for this trade (for PerPosition).
   */
  entryCount?: number;
  /**
   * @property {number} [exitCount] - Optional: Number of exit executions aggregated for this trade (for PerPosition).
   */
  exitCount?: number;
  /**
   * @property {number} [fifoTradeCount] - Optional: Number of FIFO trades aggregated into this PerPosition trade.
   */
  fifoTradeCount?: number;
  /**
   * @property {string[]} [executionIds] - Optional: List of execution IDs associated with this trade.
   */
  executionIds?: string[];
  /**
   * @property {boolean} [isPartiallyOpen] - Optional: Indicates if the underlying position is partially open (relevant for PerPosition).
   */
  isPartiallyOpen?: boolean;
  /**
   * @property {string} [positionId] - Optional: Identifier of the parent position for FIFO-to-Position mapping.
   */
  positionId?: string; // Parent position identifier for FIFO-to-Position mapping
}

/**
 * @interface TradingStats
 * @description Represents aggregated trading statistics, matching the TradingStats DynamoDB table.
 * Partition Key: `userId`, Sort Key: `statsType`.
 */
export interface TradingStats {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {'ALL' | 'DAILY' | 'WEEKLY' | 'MONTHLY'} statsType - The type of statistics: 'ALL', 'DAILY', 'WEEKLY', or 'MONTHLY'.
   */
  statsType: "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";
  /**
   * @property {'fifo' | 'perPosition'} calculationMethod - The method used for calculating these statistics.
   */
  calculationMethod: "fifo" | "perPosition";
  /**
   * @property {string} calculatedAt - Timestamp indicating when these statistics were last calculated.
   */
  calculatedAt: string;
  /**
   * @property {number} totalTrades - The total number of trades included in these statistics.
   */
  totalTrades: number;
  /**
   * @property {number} winningTrades - The number of trades that resulted in a profit.
   */
  winningTrades: number;
  /**
   * @property {number} losingTrades - The number of trades that resulted in a loss.
   */
  losingTrades: number;
  /**
   * @property {number} winRate - The win rate as a percentage (0-100).
   */
  winRate: number; // Percentage (0-100)
  /**
   * @property {number} grossPL - The gross Profit/Loss before commissions.
   */
  grossPL: number;
  /**
   * @property {number} totalPL - The net Profit/Loss, including commissions (gross - commission).
   */
  totalPL: number; // Net P&L (gross - commission)
  /**
   * @property {number} totalCommission - The total commission paid. This value is typically negative (cost).
   */
  totalCommission: number; // Negative value (cost)
  /**
   * @property {number} profitFactor - The profit factor (gross profits / gross losses).
   */
  profitFactor: number;
  /**
   * @property {number} expectancy - The average expected profit or loss per trade.
   */
  expectancy: number;
  /**
   * @property {number} maxDrawdown - The largest peak-to-trough decline in cumulative P&L.
   */
  maxDrawdown: number;
  /**
   * @property {number} [maxValue] - Optional: The highest cumulative P&L recorded (client-side only).
   */
  maxValue?: number; // Highest cumulative P&L (client-side only)
  /**
   * @property {number} [minValue] - Optional: The lowest cumulative P&L recorded (client-side only).
   */
  minValue?: number; // Lowest cumulative P&L (client-side only)
  /**
   * @property {number} [averageWin] - Optional: The average profit of winning trades.
   */
  averageWin?: number;
  /**
   * @property {number} [averageLoss] - Optional: The average loss of losing trades.
   */
  averageLoss?: number;
  /**
   * @property {number} [largestWin] - Optional: The largest single winning trade.
   */
  largestWin?: number;
  /**
   * @property {number} [largestLoss] - Optional: The largest single losing trade.
   */
  largestLoss?: number;
  /**
   * @property {number} [averageHoldTime] - Optional: The average duration trades were held.
   */
  averageHoldTime?: number;
  /**
   * @property {number} [consecutiveWins] - Optional: The longest streak of consecutive winning trades.
   */
  consecutiveWins?: number;
  /**
   * @property {number} [consecutiveLosses] - Optional: The longest streak of consecutive losing trades.
   */
  consecutiveLosses?: number;
}

/**
 * @interface ExecutionQueryParams
 * @description Query parameters for fetching trading executions.
 */
export interface ExecutionQueryParams {
  /**
   * @property {string} [startDate] - Optional: Start date in YYYY-MM-DD format to filter executions.
   */
  startDate?: string; // YYYY-MM-DD
  /**
   * @property {string} [endDate] - Optional: End date in YYYY-MM-DD format to filter executions.
   */
  endDate?: string; // YYYY-MM-DD
  /**
   * @property {string} [symbol] - Optional: Filter executions by a specific trading symbol.
   */
  symbol?: string;
  /**
   * @property {number} [limit] - Optional: The maximum number of executions to return.
   */
  limit?: number;
  /**
   * @property {string} [nextToken] - Optional: Token for pagination to retrieve the next set of results.
   */
  nextToken?: string;
}

/**
 * @interface TradeQueryParams
 * @description Query parameters for fetching matched trades.
 */
export interface TradeQueryParams {
  /**
   * @property {'fifo' | 'perPosition'} [method] - Optional: The calculation method ('fifo' or 'perPosition') to filter trades.
   */
  method?: "fifo" | "perPosition";
  /**
   * @property {'fifo' | 'perPosition'} [calculationMethod] - Optional: Alias for `method`. The calculation method ('fifo' or 'perPosition') to filter trades.
   */
  calculationMethod?: "fifo" | "perPosition"; // Alias for method
  /**
   * @property {string} [symbol] - Optional: Filter trades by a specific trading symbol.
   */
  symbol?: string;
  /**
   * @property {string} [startDate] - Optional: Start date to filter trades (e.g., YYYY-MM-DD).
   */
  startDate?: string;
  /**
   * @property {string} [endDate] - Optional: End date to filter trades (e.g., YYYY-MM-DD).
   */
  endDate?: string;
  /**
   * @property {number} [limit] - Optional: The maximum number of trades to return.
   */
  limit?: number;
  /**
   * @property {number} [offset] - Optional: The number of records to skip for pagination.
   */
  offset?: number;
  /**
   * @property {string} [nextToken] - Optional: Token for pagination to retrieve the next set of results.
   */
  nextToken?: string;
  /**
   * @property {string} [userId] - Optional: User ID for whom to fetch trades. Will be replaced by interceptor.
   */
  userId?: string; // Will be replaced by interceptor
}

/**
 * @interface StatsQueryParams
 * @description Query parameters for fetching trading statistics.
 */
export interface StatsQueryParams {
  /**
   * @property {'ALL' | 'DAILY' | 'WEEKLY' | 'MONTHLY'} [period] - Optional: The period for which to retrieve statistics.
   */
  period?: "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";
}

/**
 * @interface ExecutionsResponse
 * @description API response structure for trading executions.
 */
export interface ExecutionsResponse {
  /**
   * @property {TradingExecution[]} executions - An array of trading execution objects.
   */
  executions: TradingExecution[];
  /**
   * @property {number} total - The total count of executions available.
   */
  total: number;
  /**
   * @property {string} [nextToken] - Optional: Token for pagination to retrieve the next set of results.
   */
  nextToken?: string;
}

/**
 * @interface TradesResponse
 * @description API response structure for matched trades.
 */
export interface TradesResponse {
  /**
   * @property {MatchedTrade[]} trades - An array of matched trade objects.
   */
  trades: MatchedTrade[];
  /**
   * @property {number} total - The total count of trades available.
   */
  total: number;
  /**
   * @property {string} [nextToken] - Optional: Token for pagination to retrieve the next set of results.
   */
  nextToken?: string;
}

/**
 * @interface StatsResponse
 * @description API response structure for trading statistics. Extends `TradingStats`.
 */
export interface StatsResponse extends TradingStats {}

/**
 * @interface Trade
 * @description Client-side representation of a trade, transformed from MatchedTrade.
 */
export interface Trade {
  id: string;
  symbol: string;
  side: "long" | "short";
  entryDate: Date;
  exitDate: Date | null;
  tradingDay: string;
  entryPrice: number;
  exitPrice: number | null;
  quantity: number;
  pl: number;
  plPercent: number | null;
  duration: number | null;
  executions: unknown[];
  commission: number;
  originalCommission?: number;
  status: "open" | "closed";
  hasCommissionOverride?: boolean;
  hasJournal?: boolean;
  broker?: string;
  account?: string;
  mappingId?: string;
  brokerTag?: string;
  accountTags?: string[];
  entryCount?: number;
  exitCount?: number;
  fifoTradeCount?: number;
  isPartiallyOpen?: boolean;
  positionId?: string;
}

/**
 * @interface DayStats
 * @description Aggregated statistics for a single trading day.
 */
export interface DayStats {
  pl: number;
  tradeCount: number;
  winRate: number;
  commissions: number;
  trades: Trade[];
}
