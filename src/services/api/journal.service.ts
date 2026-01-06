/**
 * @file Journal Service - AWS API Gateway Implementation
 *
 * Handles trade journal CRUD operations via AWS API Gateway for the TiltedTrades mobile app.
 * All endpoints use :userId placeholder which is automatically replaced by the API client interceptor.
 */

import { apiClient } from "./client";
import type {
  TradeJournal,
  JournalQueryParams,
  CreateJournalRequest,
  UpdateJournalRequest,
  JournalResponse,
  JournalsResponse,
  JournalTagsResponse,
} from "@/types/api/journal.types";

/**
 * API Endpoints - :userId is replaced by the API client interceptor
 */
const ENDPOINTS = {
  journals: "/api/users/:userId/journals",
  journal: (tradeId: string) => `/api/users/:userId/trades/${tradeId}/journal`,
  charts: (tradeId: string) => `/api/users/:userId/trades/${tradeId}/journal/charts`,
  chart: (tradeId: string, chartId: string) =>
    `/api/users/:userId/trades/${tradeId}/journal/charts/${chartId}`,
  journalTags: "/api/users/:userId/journal-tags",
};

/**
 * Journal service for managing trade journal CRUD operations.
 * All userId placeholders are automatically replaced by the API client.
 */
export const journalService = {
  /**
   * Get all journals for the user
   * @param params - Optional query parameters for filtering
   * @returns Promise resolving to array of trade journals
   */
  async getJournals(params?: JournalQueryParams): Promise<TradeJournal[]> {
    console.log("API: getJournals called", params);

    try {
      const queryParams: Record<string, string> = {};
      if (params?.tags) queryParams.tags = params.tags.join(",");
      if (params?.symbol) queryParams.symbol = params.symbol;
      if (params?.calculationMethod) queryParams.calculationMethod = params.calculationMethod;
      if (params?.startDate) queryParams.startDate = params.startDate;
      if (params?.endDate) queryParams.endDate = params.endDate;
      if (params?.limit) queryParams.limit = String(params.limit);
      if (params?.nextToken) queryParams.nextToken = params.nextToken;

      const response = await apiClient.get<TradeJournal[] | JournalsResponse>(
        ENDPOINTS.journals,
        Object.keys(queryParams).length > 0 ? queryParams : undefined,
      );

      // Handle both array and wrapped response
      if (Array.isArray(response)) {
        return response;
      }
      return response.journals || [];
    } catch (error) {
      console.error("Error fetching journals:", error);
      return [];
    }
  },

  /**
   * Get journal for a specific trade
   * @param tradeId - The trade ID to get the journal for
   * @param calculationMethod - 'fifo' or 'perPosition' to get the correct journal
   * @param includeChildren - If true, also fetch child trade journals (for position journals)
   * @returns Promise resolving to TradeJournal or null if not found
   */
  async getJournal(
    tradeId: string,
    calculationMethod?: "fifo" | "perPosition",
    includeChildren?: boolean,
  ): Promise<TradeJournal | null> {
    console.log("API: getJournal called", {
      tradeId,
      calculationMethod,
      includeChildren,
    });

    try {
      const queryParams: Record<string, string> = {};
      if (calculationMethod) {
        queryParams.method = calculationMethod;
      }
      if (includeChildren) {
        queryParams.includeChildren = "true";
      }
      const response = await apiClient.get<TradeJournal>(
        ENDPOINTS.journal(tradeId),
        Object.keys(queryParams).length > 0 ? queryParams : undefined,
      );
      return response;
    } catch (error: unknown) {
      // 404 is expected when no journal exists - return null without logging error
      const apiError = error as {
        status?: number;
        code?: string;
        message?: string;
      };
      if (
        apiError?.status === 404 ||
        apiError?.code === "NOT_FOUND" ||
        apiError?.message?.toLowerCase().includes("not found")
      ) {
        return null;
      }
      console.error("Error fetching journal:", error);
      return null;
    }
  },

  /**
   * Create or update a journal entry
   * @param tradeId - The trade ID for the journal
   * @param data - Journal data to save
   * @returns Promise resolving to the saved TradeJournal
   * @throws Error if save fails
   */
  async saveJournal(
    tradeId: string,
    data: CreateJournalRequest | UpdateJournalRequest,
  ): Promise<TradeJournal> {
    console.log("API: saveJournal called", { tradeId, data });

    try {
      // POST creates or updates (upsert)
      const response = await apiClient.post<JournalResponse>(ENDPOINTS.journal(tradeId), data);
      return response.journal;
    } catch (error) {
      console.error("Error saving journal:", error);
      throw error;
    }
  },

  /**
   * Delete a journal entry
   * @param tradeId - The trade ID for the journal to delete
   * @param calculationMethod - 'fifo' or 'perPosition' to delete the correct journal
   * @param deleteCommissionOverride - If true, also deletes the commission override
   * @throws Error if delete fails
   */
  async deleteJournal(
    tradeId: string,
    calculationMethod?: "fifo" | "perPosition",
    deleteCommissionOverride?: boolean,
  ): Promise<void> {
    console.log("API: deleteJournal called", {
      tradeId,
      calculationMethod,
      deleteCommissionOverride,
    });

    try {
      const params: string[] = [];
      if (calculationMethod) {
        params.push(`method=${calculationMethod}`);
      }
      if (deleteCommissionOverride) {
        params.push("deleteCommissionOverride=true");
      }
      let url = ENDPOINTS.journal(tradeId);
      if (params.length > 0) {
        url += `?${params.join("&")}`;
      }
      await apiClient.delete(url);
    } catch (error) {
      console.error("Error deleting journal:", error);
      throw error;
    }
  },

  /**
   * Delete a chart from a journal
   * @param tradeId - The trade ID for the journal
   * @param chartId - The chart ID to delete
   * @param calculationMethod - 'fifo' or 'perPosition' to identify the correct journal
   * @throws Error if delete fails
   */
  async deleteChart(
    tradeId: string,
    chartId: string,
    calculationMethod?: "fifo" | "perPosition",
  ): Promise<void> {
    console.log("API: deleteChart called", {
      tradeId,
      chartId,
      calculationMethod,
    });

    try {
      let url = ENDPOINTS.chart(tradeId, chartId);
      if (calculationMethod) {
        url += `?method=${calculationMethod}`;
      }
      await apiClient.delete(url);
    } catch (error) {
      console.error("Error deleting chart:", error);
      throw error;
    }
  },

  /**
   * Search journals by tag
   * @param tag - The tag to search for
   * @returns Promise resolving to array of matching journals
   */
  async searchByTag(tag: string): Promise<TradeJournal[]> {
    return this.getJournals({ tags: [tag] });
  },

  /**
   * Get journals by date range
   * @param startDate - Start date (YYYY-MM-DD)
   * @param endDate - End date (YYYY-MM-DD)
   * @returns Promise resolving to array of journals in the date range
   */
  async getJournalsByDateRange(startDate: string, endDate: string): Promise<TradeJournal[]> {
    return this.getJournals({ startDate, endDate });
  },

  /**
   * Get all unique tags used in journals
   * Fetches from dedicated /journal-tags endpoint for reliable persistence
   * Falls back to scanning journals if endpoint returns empty
   * @returns Promise resolving to array of unique tags
   */
  async getAllTags(): Promise<string[]> {
    console.log("API: getAllTags called");

    try {
      // First try the dedicated journal-tags endpoint
      const response = await apiClient.get<JournalTagsResponse>(ENDPOINTS.journalTags);

      if (response.journalTags && response.journalTags.length > 0) {
        console.log("Using dedicated journal-tags endpoint:", response.journalTags.length, "tags");
        return response.journalTags;
      }

      // Fall back to scanning journals for backward compatibility
      console.log("Falling back to journal scan for tags");
      const journals = await this.getJournals();
      const tagSet = new Set<string>();
      journals.forEach((journal) => {
        journal.tags?.forEach((tag) => tagSet.add(tag));
        journal.executionNotes?.forEach((execNote) => {
          execNote.tags?.forEach((tag) => tagSet.add(tag));
        });
      });
      return Array.from(tagSet).sort();
    } catch (error) {
      console.error("Error fetching tags:", error);
      return [];
    }
  },

  /**
   * Add new tags to the persisted journal tags list
   * This ensures tags are stored reliably in UserPreferences
   * @param tags - Tags to add
   * @returns Promise resolving to updated array of all tags
   */
  async addJournalTags(tags: string[]): Promise<string[]> {
    console.log("API: addJournalTags called", { tags });

    try {
      const response = await apiClient.post<JournalTagsResponse>(ENDPOINTS.journalTags, {
        addTags: tags,
      });
      return response.journalTags || [];
    } catch (error) {
      console.error("Error adding journal tags:", error);
      // Don't throw - tags are also stored in journals
      return [];
    }
  },

  /**
   * Check if a journal exists for a trade
   * @param tradeId - The trade ID to check
   * @param calculationMethod - 'fifo' or 'perPosition' to check the correct journal
   * @returns Promise resolving to boolean indicating if journal exists
   */
  async hasJournal(tradeId: string, calculationMethod?: "fifo" | "perPosition"): Promise<boolean> {
    try {
      const journal = await this.getJournal(tradeId, calculationMethod);
      return journal !== null;
    } catch {
      return false;
    }
  },

  /**
   * Get journals for multiple trades (batch operation)
   * @deprecated Use trade.hasJournal from the trades API instead for better performance
   * @param tradeIds - Array of trade IDs to fetch journals for
   * @returns Promise resolving to Map of tradeId to TradeJournal
   */
  async getJournalsForTrades(tradeIds: string[]): Promise<Map<string, TradeJournal>> {
    const result = new Map<string, TradeJournal>();

    // Fetch all journals (Lambda now paginates through all results)
    const journals = await this.getJournals();

    journals.forEach((journal) => {
      if (tradeIds.includes(journal.tradeId)) {
        result.set(journal.tradeId, journal);
      }
    });

    return result;
  },

  // Legacy method aliases for backwards compatibility

  /**
   * Legacy alias for saveJournal with notes parameter
   * @deprecated Use saveJournal instead
   */
  async createJournal(
    tradeId: string,
    data: {
      notes: string;
      tags?: string[];
      calculationMethod?: "fifo" | "perPosition";
    },
  ): Promise<TradeJournal> {
    return this.saveJournal(tradeId, {
      journalText: data.notes,
      tags: data.tags,
      calculationMethod: data.calculationMethod,
    });
  },

  /**
   * Legacy alias for saveJournal with notes parameter
   * @deprecated Use saveJournal instead
   */
  async updateJournal(
    tradeId: string,
    data: { notes?: string; tags?: string[] },
  ): Promise<TradeJournal> {
    return this.saveJournal(tradeId, {
      journalText: data.notes || "",
      tags: data.tags,
    });
  },
};

export default journalService;
