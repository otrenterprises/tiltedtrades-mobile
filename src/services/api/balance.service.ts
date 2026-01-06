/**
 * @file Balance Service - AWS API Gateway Implementation
 *
 * Handles balance entries, recurring templates, and running balance calculations.
 * Server handles all balance computations and template processing.
 */
import { apiClient } from "./client";
import type {
  ApiBalanceEntry,
  ApiRecurringTemplate,
  BalanceResponse,
  CreateBalanceEntryRequest,
  UpdateBalanceEntryRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
} from "@/types/api/balance.types";

/**
 * Represents a point in the balance history chart.
 */
export interface BalanceHistoryPoint {
  date: string;
  balance: number;
}

/**
 * API Endpoints for the balance service.
 * :userId is replaced by the API client interceptor.
 */
const ENDPOINTS = {
  balance: "/api/users/:userId/balance",
  templates: "/api/users/:userId/balance/templates",
  history: "/api/users/:userId/balance/history",
};

/**
 * Service object for interacting with the balance-related API endpoints.
 */
export const balanceService = {
  /**
   * Fetches all balance entries, templates, and the current running balance.
   * @returns A promise that resolves to the complete balance response.
   */
  async getBalance(): Promise<BalanceResponse> {
    return apiClient.get<BalanceResponse>(ENDPOINTS.balance);
  },

  /**
   * Creates a new balance entry.
   * @param data - The data for the new entry.
   * @returns A promise that resolves to the newly created balance entry.
   */
  async createEntry(data: CreateBalanceEntryRequest): Promise<ApiBalanceEntry> {
    return apiClient.post<ApiBalanceEntry>(ENDPOINTS.balance, data);
  },

  /**
   * Updates an existing balance entry.
   * @param entryId - The ID of the entry to update.
   * @param data - The fields to update.
   * @returns A promise that resolves to the updated balance entry.
   */
  async updateEntry(entryId: string, data: UpdateBalanceEntryRequest): Promise<ApiBalanceEntry> {
    return apiClient.put<ApiBalanceEntry>(`${ENDPOINTS.balance}/${entryId}`, data);
  },

  /**
   * Deletes a balance entry.
   * @param entryId - The ID of the entry to delete.
   * @returns A promise that resolves when the deletion is complete.
   */
  async deleteEntry(entryId: string): Promise<void> {
    await apiClient.delete<void>(`${ENDPOINTS.balance}/${entryId}`);
  },

  /**
   * Fetches all recurring templates.
   * @returns A promise that resolves to an array of recurring templates.
   */
  async getTemplates(): Promise<ApiRecurringTemplate[]> {
    return apiClient.get<ApiRecurringTemplate[]>(ENDPOINTS.templates);
  },

  /**
   * Creates a new recurring template.
   * @param data - The data for the new template.
   * @returns A promise that resolves to the newly created template.
   */
  async createTemplate(data: CreateTemplateRequest): Promise<ApiRecurringTemplate> {
    return apiClient.post<ApiRecurringTemplate>(ENDPOINTS.templates, data);
  },

  /**
   * Updates an existing recurring template.
   * @param templateId - The ID of the template to update.
   * @param data - The fields to update.
   * @returns A promise that resolves to the updated template.
   */
  async updateTemplate(
    templateId: string,
    data: UpdateTemplateRequest,
  ): Promise<ApiRecurringTemplate> {
    return apiClient.put<ApiRecurringTemplate>(`${ENDPOINTS.templates}/${templateId}`, data);
  },

  /**
   * Deletes a recurring template.
   * @param templateId - The ID of the template to delete.
   * @returns A promise that resolves when the deletion is complete.
   */
  async deleteTemplate(templateId: string): Promise<void> {
    await apiClient.delete<void>(`${ENDPOINTS.templates}/${templateId}`);
  },

  /**
   * Fetches just the current running balance.
   * This is a convenience method that calls getBalance and extracts the runningBalance.
   * @returns A promise that resolves to the current balance number.
   */
  async getCurrentBalance(): Promise<number> {
    const response = await this.getBalance();
    return response.runningBalance;
  },

  /**
   * Fetches the historical balance data for charting.
   * @returns A promise that resolves to an array of {date, balance} points.
   */
  async getBalanceHistory(): Promise<BalanceHistoryPoint[]> {
    return apiClient.get<BalanceHistoryPoint[]>(ENDPOINTS.history);
  },
};

export default balanceService;
