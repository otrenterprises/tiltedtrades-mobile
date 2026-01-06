/**
 * @file useCommissionOverride.ts
 * @description React Query hook for updating the commission on a trade.
 *
 * This hook provides a mutation function to override the commission for a specific trade.
 * It uses `@tanstack/react-query`'s `useMutation` to handle the API request,
 * state management (isLoading, error), and cache invalidation.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/services/api/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Trade } from "@/types/api/trade.types";

/**
 * @interface CommissionOverridePayload
 * @description The payload required to update a trade's commission.
 */
export interface CommissionOverridePayload {
  /** The unique identifier of the trade to update. */
  tradeId: string;
  /** The new commission value (should be negative for costs). */
  newCommission: number;
  /** The original commission value, if available. */
  originalCommission?: number;
  /** The reason for the commission override. */
  reason?: string;
}

/**
 * @interface CommissionOverrideResponse
 * @description The API response when updating commission
 */
export interface CommissionOverrideResponse {
  success: boolean;
  trade?: Trade;
  message?: string;
}

/**
 * @hook useCommissionOverride
 * @description Provides a mutation function to save a commission override for a trade.
 *
 * This hook abstracts the API call to update a trade's commission. It handles
 * authentication, request state, and automatic cache invalidation of the 'trades' query
 * upon successful update.
 *
 * @returns An object containing:
 *  - `saveOverride`: The mutation function to call with the commission override payload.
 *  - `saveOverrideAsync`: The async mutation function for await usage.
 *  - `isLoading`: A boolean indicating if the mutation is in progress.
 *  - `error`: The error object if the mutation fails.
 *  - `reset`: A function to reset the mutation state.
 */
export const useCommissionOverride = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const mutationFn = async (
    payload: CommissionOverridePayload,
  ): Promise<CommissionOverrideResponse> => {
    if (!user?.userId) {
      throw new Error("User is not authenticated.");
    }

    const { tradeId, ...body } = payload;
    // Use :userId placeholder - apiClient interceptor will replace it
    const endpoint = `/users/:userId/trades/${tradeId}/commission`;

    // apiClient.put returns data directly (not wrapped in { data })
    const response = await apiClient.put<CommissionOverrideResponse>(endpoint, body);
    return response;
  };

  const mutation = useMutation<CommissionOverrideResponse, Error, CommissionOverridePayload>({
    mutationFn,
    onSuccess: () => {
      // Invalidate queries to refetch trade data and reflect the update
      queryClient.invalidateQueries({ queryKey: ["trades"] });
      queryClient.invalidateQueries({ queryKey: ["allTrades"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return {
    saveOverride: mutation.mutate,
    saveOverrideAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
};
