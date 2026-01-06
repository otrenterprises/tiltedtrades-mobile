/**
 * @fileoverview Balance API Types for TiltedTrades Mobile.
 * These types match the AWS DynamoDB schema for balance data and are used throughout the mobile application
 * for consistency and clarity in data structures related to balance entries and recurring templates.
 */

/**
 * @type BalanceEntryType
 * @description The type of balance entry: 'deposit', 'withdrawal', 'fee', or 'commission_adjustment'.
 */
export type BalanceEntryType = "deposit" | "withdrawal" | "fee" | "commission_adjustment";

/**
 * @interface CommissionAdjustmentMeta
 * @description Metadata for commission adjustment entries.
 */
export interface CommissionAdjustmentMeta {
  /**
   * @property {number} [tradeCount] - Optional: Number of trades affected by this adjustment.
   */
  tradeCount?: number;
  /**
   * @property {number} [contractCount] - Optional: Number of contracts affected by this adjustment.
   */
  contractCount?: number;
  /**
   * @property {string} [startDate] - Optional: Start date of the period for this adjustment (YYYY-MM-DD).
   */
  startDate?: string;
  /**
   * @property {string} [endDate] - Optional: End date of the period for this adjustment (YYYY-MM-DD).
   */
  endDate?: string;
  /**
   * @property {string} [symbol] - Optional: Symbol associated with this commission adjustment.
   */
  symbol?: string;
}

/**
 * @interface ApiBalanceEntry
 * @description Represents a single balance entry, matching the UserBalance DynamoDB table.
 * Partition Key: `userId`, Sort Key: `entryId`.
 */
export interface ApiBalanceEntry {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {string} entryId - The unique identifier for this balance entry.
   */
  entryId: string;
  /**
   * @property {BalanceEntryType} type - The type of balance entry.
   */
  type: BalanceEntryType;
  /**
   * @property {number} amount - The amount of the entry (positive for deposits, negative for withdrawals).
   */
  amount: number;
  /**
   * @property {string} date - The date of the entry in YYYY-MM-DD format.
   */
  date: string;
  /**
   * @property {string} description - A description of the balance entry.
   */
  description: string;
  /**
   * @property {string} [broker] - Optional: The broker associated with this entry.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account associated with this entry.
   */
  account?: string;
  /**
   * @property {number} [balance] - Optional: The running balance after this entry.
   */
  balance?: number;
  /**
   * @property {string} [generatedFromTemplate] - Optional: The template ID if this entry was auto-generated.
   */
  generatedFromTemplate?: string;
  /**
   * @property {CommissionAdjustmentMeta} [commissionMeta] - Optional: Metadata for commission adjustment entries.
   */
  commissionMeta?: CommissionAdjustmentMeta;
  /**
   * @property {string} createdAt - ISO timestamp of when the entry was created.
   */
  createdAt: string;
  /**
   * @property {string} updatedAt - ISO timestamp of when the entry was last updated.
   */
  updatedAt: string;
}

/**
 * @interface ApiRecurringTemplate
 * @description Represents a recurring balance template for auto-generating entries.
 * Partition Key: `userId`, Sort Key: `entryId` (prefixed with 'template#').
 */
export interface ApiRecurringTemplate {
  /**
   * @property {string} userId - The unique identifier for the user.
   */
  userId: string;
  /**
   * @property {string} entryId - The unique identifier for this template.
   */
  entryId: string;
  /**
   * @property {BalanceEntryType} type - The type of balance entry this template generates.
   */
  type: BalanceEntryType;
  /**
   * @property {number} amount - The amount for generated entries.
   */
  amount: number;
  /**
   * @property {string} date - The start date for the recurring template in YYYY-MM-DD format.
   */
  date: string;
  /**
   * @property {string} description - A description for generated entries.
   */
  description: string;
  /**
   * @property {string} [broker] - Optional: The broker for generated entries.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account for generated entries.
   */
  account?: string;
  /**
   * @property {number} dayOfMonth - The day of the month when entries are generated (1-31).
   */
  dayOfMonth: number;
  /**
   * @property {string | null} [endDate] - Optional: The end date for the recurring template (null for indefinite).
   */
  endDate?: string | null;
  /**
   * @property {string} createdAt - ISO timestamp of when the template was created.
   */
  createdAt: string;
  /**
   * @property {string} updatedAt - ISO timestamp of when the template was last updated.
   */
  updatedAt: string;
}

/**
 * @interface BalanceResponse
 * @description API response structure for balance data.
 */
export interface BalanceResponse {
  /**
   * @property {ApiBalanceEntry[]} entries - An array of balance entry objects.
   */
  entries: ApiBalanceEntry[];
  /**
   * @property {ApiRecurringTemplate[]} templates - An array of recurring template objects.
   */
  templates: ApiRecurringTemplate[];
  /**
   * @property {number} runningBalance - The current running balance.
   */
  runningBalance: number;
}

/**
 * @interface TemplatesResponse
 * @description API response structure for templates.
 */
export interface TemplatesResponse {
  /**
   * @property {ApiRecurringTemplate[]} templates - An array of recurring template objects.
   */
  templates: ApiRecurringTemplate[];
}

/**
 * @interface CreateBalanceEntryRequest
 * @description Request body for creating a new balance entry.
 */
export interface CreateBalanceEntryRequest {
  /**
   * @property {BalanceEntryType} type - The type of balance entry.
   */
  type: BalanceEntryType;
  /**
   * @property {number} amount - The amount of the entry.
   */
  amount: number;
  /**
   * @property {string} date - The date of the entry in YYYY-MM-DD format.
   */
  date: string;
  /**
   * @property {string} [description] - Optional: A description of the balance entry.
   */
  description?: string;
  /**
   * @property {string} [broker] - Optional: The broker associated with this entry.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account associated with this entry.
   */
  account?: string;
  /**
   * @property {number} [tradeCount] - Optional: Number of trades (for commission adjustments).
   */
  tradeCount?: number;
  /**
   * @property {number} [contractCount] - Optional: Number of contracts (for commission adjustments).
   */
  contractCount?: number;
  /**
   * @property {string} [startDate] - Optional: Start date for commission adjustment period.
   */
  startDate?: string;
  /**
   * @property {string} [endDate] - Optional: End date for commission adjustment period.
   */
  endDate?: string;
  /**
   * @property {string} [symbol] - Optional: Symbol for commission adjustments.
   */
  symbol?: string;
}

/**
 * @interface UpdateBalanceEntryRequest
 * @description Request body for updating an existing balance entry.
 */
export interface UpdateBalanceEntryRequest {
  /**
   * @property {BalanceEntryType} [type] - Optional: The type of balance entry.
   */
  type?: BalanceEntryType;
  /**
   * @property {number} [amount] - Optional: The amount of the entry.
   */
  amount?: number;
  /**
   * @property {string} [date] - Optional: The date of the entry in YYYY-MM-DD format.
   */
  date?: string;
  /**
   * @property {string} [description] - Optional: A description of the balance entry.
   */
  description?: string;
  /**
   * @property {string} [broker] - Optional: The broker associated with this entry.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account associated with this entry.
   */
  account?: string;
  /**
   * @property {number} [tradeCount] - Optional: Number of trades (for commission adjustments).
   */
  tradeCount?: number;
  /**
   * @property {number} [contractCount] - Optional: Number of contracts (for commission adjustments).
   */
  contractCount?: number;
  /**
   * @property {string} [startDate] - Optional: Start date for commission adjustment period.
   */
  startDate?: string;
  /**
   * @property {string} [endDate] - Optional: End date for commission adjustment period.
   */
  endDate?: string;
  /**
   * @property {string} [symbol] - Optional: Symbol for commission adjustments.
   */
  symbol?: string;
}

/**
 * @interface CreateTemplateRequest
 * @description Request body for creating a new recurring template.
 */
export interface CreateTemplateRequest {
  /**
   * @property {BalanceEntryType} type - The type of balance entry this template generates.
   */
  type: BalanceEntryType;
  /**
   * @property {number} amount - The amount for generated entries.
   */
  amount: number;
  /**
   * @property {string} date - The start date for the recurring template in YYYY-MM-DD format.
   */
  date: string;
  /**
   * @property {string} [description] - Optional: A description for generated entries.
   */
  description?: string;
  /**
   * @property {string} [broker] - Optional: The broker for generated entries.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account for generated entries.
   */
  account?: string;
  /**
   * @property {number} dayOfMonth - The day of the month when entries are generated (1-31).
   */
  dayOfMonth: number;
  /**
   * @property {string} [endDate] - Optional: The end date for the recurring template.
   */
  endDate?: string;
}

/**
 * @interface UpdateTemplateRequest
 * @description Request body for updating an existing recurring template.
 */
export interface UpdateTemplateRequest {
  /**
   * @property {BalanceEntryType} [type] - Optional: The type of balance entry this template generates.
   */
  type?: BalanceEntryType;
  /**
   * @property {number} [amount] - Optional: The amount for generated entries.
   */
  amount?: number;
  /**
   * @property {string} [date] - Optional: The start date for the recurring template.
   */
  date?: string;
  /**
   * @property {string} [description] - Optional: A description for generated entries.
   */
  description?: string;
  /**
   * @property {string} [broker] - Optional: The broker for generated entries.
   */
  broker?: string;
  /**
   * @property {string} [account] - Optional: The account for generated entries.
   */
  account?: string;
  /**
   * @property {number} [dayOfMonth] - Optional: The day of the month when entries are generated.
   */
  dayOfMonth?: number;
  /**
   * @property {string | null} [endDate] - Optional: The end date for the recurring template (null to remove).
   */
  endDate?: string | null;
}
