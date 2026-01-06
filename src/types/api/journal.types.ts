/**
 * @fileoverview Journal API Types for TiltedTrades Mobile.
 * These types match the AWS DynamoDB schema for trade journals and are used throughout
 * the mobile application for consistency in journal-related data structures.
 */

/**
 * @interface ChartReference
 * @description Reference to a chart image stored in S3 or external URL.
 */
export interface ChartReference {
  /**
   * @property {string} chartId - Unique identifier for the chart.
   */
  chartId: string;
  /**
   * @property {string} [s3Key] - S3 object key for uploaded charts.
   */
  s3Key?: string;
  /**
   * @property {string} [url] - External URL for linked charts (e.g., TradingView).
   */
  url?: string;
  /**
   * @property {string} [caption] - Optional caption/description for the chart.
   */
  caption?: string;
  /**
   * @property {string} uploadedAt - ISO timestamp of when the chart was uploaded.
   */
  uploadedAt: string;
}

/**
 * @interface ExecutionNote
 * @description Note attached to a specific execution within a trade.
 * @deprecated Use childJournals instead for trade-level journals.
 */
export interface ExecutionNote {
  /**
   * @property {string} executionId - ID of the execution this note belongs to.
   */
  executionId: string;
  /**
   * @property {string} note - The note content.
   */
  note: string;
  /**
   * @property {string[]} [tags] - Optional tags for the note.
   */
  tags?: string[];
  /**
   * @property {number} [tradeNumber] - Trade number within the position.
   */
  tradeNumber?: number;
  /**
   * @property {'entry' | 'exit'} type - Whether this is an entry or exit execution.
   */
  type: "entry" | "exit";
  /**
   * @property {string} timestamp - ISO timestamp of the execution.
   */
  timestamp: string;
  /**
   * @property {string} updatedAt - ISO timestamp of when the note was last updated.
   */
  updatedAt: string;
}

/**
 * @interface CommissionOverride
 * @description Commission override stored with journal entry.
 */
export interface CommissionOverride {
  /**
   * @property {number} originalCommission - Original commission before override.
   */
  originalCommission: number;
  /**
   * @property {number} overrideCommission - The overridden commission value.
   */
  overrideCommission: number;
  /**
   * @property {string} [reason] - Optional reason for the override.
   */
  reason?: string;
  /**
   * @property {string} [lastModified] - ISO timestamp of when override was set/updated.
   */
  lastModified?: string;
}

/**
 * @interface TradeJournal
 * @description Represents a trade journal entry, matching the TradeJournals DynamoDB table.
 * Partition Key: `userId`, Sort Key: `tradeId`.
 */
export interface TradeJournal {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {string} tradeId - The unique identifier for this journal entry (may include method prefix).
   */
  tradeId: string;
  /**
   * @property {string} [rawTradeId] - Original tradeId without method prefix (e.g., "123_456_0" vs "fifo#123_456_0").
   */
  rawTradeId?: string;
  /**
   * @property {'fifo' | 'perPosition'} [calculationMethod] - The calculation method for the associated trade.
   */
  calculationMethod?: "fifo" | "perPosition";
  /**
   * @property {string} [symbol] - The trading symbol for the associated trade.
   */
  symbol?: string;
  /**
   * @property {string} [exitDate] - ISO timestamp of the trade's exit date.
   */
  exitDate?: string;
  /**
   * @property {string} [journalText] - The main journal text/notes.
   */
  journalText?: string;
  /**
   * @property {string[]} [tags] - Tags for categorizing the journal entry.
   */
  tags?: string[];
  /**
   * @property {ChartReference[]} [chartReferences] - Array of chart image references.
   */
  chartReferences?: ChartReference[];
  /**
   * @property {CommissionOverride} [commissionOverride] - Commission override if set.
   */
  commissionOverride?: CommissionOverride;
  /**
   * @property {ExecutionNote[]} [executionNotes] - Notes for individual executions.
   * @deprecated Use childJournals instead for trade-level journals.
   */
  executionNotes?: ExecutionNote[];
  /**
   * @property {string} [broker] - Broker name for filtering.
   */
  broker?: string;
  /**
   * @property {string} [account] - Account identifier for filtering.
   */
  account?: string;
  /**
   * @property {string} [mappingId] - Normalized broker ID.
   */
  mappingId?: string;
  /**
   * @property {number} [tradePl] - Denormalized trade P&L for display.
   */
  tradePl?: number;
  /**
   * @property {number} [tradeCommission] - Denormalized trade commission for display.
   */
  tradeCommission?: number;
  /**
   * @property {'Long' | 'Short'} [tradeSide] - Denormalized trade side for display.
   */
  tradeSide?: "Long" | "Short";
  /**
   * @property {number} [tradeQuantity] - Denormalized trade quantity for display.
   */
  tradeQuantity?: number;
  /**
   * @property {number} [fifoTradeCount] - Number of underlying FIFO trades (for perPosition).
   */
  fifoTradeCount?: number;
  /**
   * @property {boolean} [hasCommissionOverride] - Whether this trade has a commission override.
   */
  hasCommissionOverride?: boolean;
  /**
   * @property {string} [parentPositionId] - For trade journals: the parent position's tradeId.
   */
  parentPositionId?: string;
  /**
   * @property {TradeJournal[]} [childJournals] - For position journals: child trade journals.
   */
  childJournals?: TradeJournal[];
  /**
   * @property {string} [createdAt] - ISO timestamp of journal creation.
   */
  createdAt?: string;
  /**
   * @property {string} [updatedAt] - ISO timestamp of last update.
   */
  updatedAt?: string;
  /**
   * @property {number} [version] - Version number for optimistic concurrency control.
   */
  version?: number;
}

/**
 * @interface JournalQueryParams
 * @description Query parameters for fetching journals.
 */
export interface JournalQueryParams {
  /**
   * @property {string[]} [tags] - Filter by tags.
   */
  tags?: string[];
  /**
   * @property {string} [symbol] - Filter by trading symbol.
   */
  symbol?: string;
  /**
   * @property {'fifo' | 'perPosition'} [calculationMethod] - Filter by calculation method.
   */
  calculationMethod?: "fifo" | "perPosition";
  /**
   * @property {string} [startDate] - Start date filter (YYYY-MM-DD or ISO).
   */
  startDate?: string;
  /**
   * @property {string} [endDate] - End date filter (YYYY-MM-DD or ISO).
   */
  endDate?: string;
  /**
   * @property {number} [limit] - Maximum number of results.
   */
  limit?: number;
  /**
   * @property {string} [nextToken] - Pagination token.
   */
  nextToken?: string;
}

/**
 * @interface CreateJournalRequest
 * @description Request body for creating a journal entry.
 */
export interface CreateJournalRequest {
  /**
   * @property {string} [journalText] - The journal text/notes.
   */
  journalText?: string;
  /**
   * @property {string[]} [tags] - Tags for the journal.
   */
  tags?: string[];
  /**
   * @property {string} [symbol] - Trading symbol.
   */
  symbol?: string;
  /**
   * @property {string} [exitDate] - Trade exit date.
   */
  exitDate?: string;
  /**
   * @property {'fifo' | 'perPosition'} [calculationMethod] - Calculation method.
   */
  calculationMethod?: "fifo" | "perPosition";
  /**
   * @property {ExecutionNote[]} [executionNotes] - Execution-level notes.
   * @deprecated Use parentPositionId for trade-level journals.
   */
  executionNotes?: ExecutionNote[];
  /**
   * @property {string} [broker] - Broker name.
   */
  broker?: string;
  /**
   * @property {string} [account] - Account identifier.
   */
  account?: string;
  /**
   * @property {string} [mappingId] - Normalized broker ID.
   */
  mappingId?: string;
  /**
   * @property {number} [tradePl] - Trade P&L.
   */
  tradePl?: number;
  /**
   * @property {number} [tradeCommission] - Trade commission.
   */
  tradeCommission?: number;
  /**
   * @property {'Long' | 'Short'} [tradeSide] - Trade side.
   */
  tradeSide?: "Long" | "Short";
  /**
   * @property {number} [tradeQuantity] - Trade quantity.
   */
  tradeQuantity?: number;
  /**
   * @property {number} [fifoTradeCount] - FIFO trade count.
   */
  fifoTradeCount?: number;
  /**
   * @property {string} [parentPositionId] - Parent position ID for hierarchical journals.
   */
  parentPositionId?: string;
}

/**
 * @interface UpdateJournalRequest
 * @description Request body for updating a journal entry. Extends CreateJournalRequest.
 */
export interface UpdateJournalRequest extends CreateJournalRequest {
  /**
   * @property {number} [version] - Version for optimistic concurrency control.
   */
  version?: number;
}

/**
 * @interface JournalResponse
 * @description API response for journal operations.
 */
export interface JournalResponse {
  /**
   * @property {string} message - Response message.
   */
  message: string;
  /**
   * @property {TradeJournal} journal - The journal data.
   */
  journal: TradeJournal;
}

/**
 * @interface JournalsResponse
 * @description API response for fetching multiple journals.
 */
export interface JournalsResponse {
  /**
   * @property {TradeJournal[]} journals - Array of journal entries.
   */
  journals: TradeJournal[];
  /**
   * @property {number} [total] - Total count of journals.
   */
  total?: number;
  /**
   * @property {string} [nextToken] - Pagination token.
   */
  nextToken?: string;
}

/**
 * @interface JournalTagsResponse
 * @description API response for journal tags.
 */
export interface JournalTagsResponse {
  /**
   * @property {string[]} journalTags - Array of unique tags.
   */
  journalTags: string[];
  /**
   * @property {number} count - Number of tags.
   */
  count: number;
}

/**
 * @interface ChartUploadRequest
 * @description Request for uploading a chart image.
 */
export interface ChartUploadRequest {
  /**
   * @property {'uploaded' | 'tradingview'} chartType - Type of chart.
   */
  chartType: "uploaded" | "tradingview";
  /**
   * @property {string} [fileExtension] - File extension for uploaded charts.
   */
  fileExtension?: string;
  /**
   * @property {string} [caption] - Caption for the chart.
   */
  caption?: string;
  /**
   * @property {string} [url] - URL for TradingView charts.
   */
  url?: string;
}
