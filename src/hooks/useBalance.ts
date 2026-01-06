/**
 * @file useBalance Hook
 *
 * Manages balance data including entries and templates using TanStack Query.
 * Provides hooks for fetching, creating, updating, and deleting balance-related data.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { balanceService } from "@/services/api/balance.service";
import { useAuth } from "@/contexts/AuthContext";
import {
  ApiRecurringTemplate,
  BalanceResponse,
  CreateBalanceEntryRequest,
  UpdateBalanceEntryRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
} from "@/types/api/balance.types";

/**
 * Query keys for balance data caching.
 */
export const BALANCE_QUERY_KEYS = {
  balance: () => ["balance"] as const,
  templates: () => ["balance", "templates"] as const,
};

/**
 * Hook to fetch all balance data (entries, templates, running balance).
 * @returns An object with balance data, loading state, error, and refetch function.
 */
export const useBalance = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error, refetch } = useQuery<BalanceResponse>({
    queryKey: BALANCE_QUERY_KEYS.balance(),
    queryFn: () => {
      console.log("useBalance: fetching balance data from API");
      return balanceService.getBalance();
    },
    enabled: isAuthenticated,
    staleTime: Infinity, // Data is manually updated via mutations
  });

  return { data, isLoading, error, refetch };
};

/**
 * Hook to fetch only the recurring balance templates.
 * @returns An object with templates data, loading state, error, and refetch function.
 */
export const useBalanceTemplates = () => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery<ApiRecurringTemplate[]>({
    queryKey: BALANCE_QUERY_KEYS.templates(),
    queryFn: async () => {
      console.log("useBalanceTemplates: fetching templates from API");
      // Attempt to get from the main balance query first to avoid a network call
      const balanceData = queryClient.getQueryData<BalanceResponse>(BALANCE_QUERY_KEYS.balance());
      if (balanceData) {
        return balanceData.templates;
      }
      // Fallback to fetching templates directly if main balance query is not cached
      return balanceService.getTemplates();
    },
    enabled: isAuthenticated,
    staleTime: Infinity,
  });

  return { data, isLoading, error, refetch };
};

/**
 * Hook to create a new balance entry.
 * @returns A mutation function to create a new balance entry.
 */
export const useCreateBalanceEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newEntry: CreateBalanceEntryRequest) => {
      console.log("useCreateBalanceEntry: creating entry", newEntry);
      return balanceService.createEntry(newEntry);
    },
    onSuccess: (newEntry) => {
      console.log("useCreateBalanceEntry: success", newEntry);
      // Update the main balance query cache
      queryClient.setQueryData<BalanceResponse>(BALANCE_QUERY_KEYS.balance(), (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          entries: [...oldData.entries, newEntry],
          runningBalance: oldData.runningBalance + newEntry.amount,
        };
      });
    },
    onError: (error: Error) => {
      console.error("useCreateBalanceEntry: error", error);
      Alert.alert("Error", `Failed to create balance entry: ${error.message}`);
    },
  });
};

/**
 * Hook to update an existing balance entry.
 * @returns A mutation function to update a balance entry.
 */
export const useUpdateBalanceEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, data }: { entryId: string; data: UpdateBalanceEntryRequest }) => {
      console.log("useUpdateBalanceEntry: updating entry", entryId, data);
      return balanceService.updateEntry(entryId, data);
    },
    onSuccess: (updatedEntry) => {
      console.log("useUpdateBalanceEntry: success", updatedEntry);
      queryClient.setQueryData<BalanceResponse>(BALANCE_QUERY_KEYS.balance(), (oldData) => {
        if (!oldData) return oldData;
        const entryIndex = oldData.entries.findIndex((e) => e.entryId === updatedEntry.entryId);
        if (entryIndex === -1) return oldData;

        const oldEntry = oldData.entries[entryIndex];
        const amountDifference = updatedEntry.amount - oldEntry.amount;

        const newEntries = [...oldData.entries];
        newEntries[entryIndex] = updatedEntry;

        return {
          ...oldData,
          entries: newEntries,
          runningBalance: oldData.runningBalance + amountDifference,
        };
      });
    },
    onError: (error: Error, variables) => {
      console.error("useUpdateBalanceEntry: error updating", variables.entryId, error);
      Alert.alert("Error", `Failed to update balance entry: ${error.message}`);
    },
  });
};

/**
 * Hook to delete a balance entry.
 * @returns A mutation function to delete a balance entry.
 */
export const useDeleteBalanceEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entryId: string) => {
      console.log("useDeleteBalanceEntry: deleting entry", entryId);
      return balanceService.deleteEntry(entryId);
    },
    onSuccess: (_, entryId) => {
      console.log("useDeleteBalanceEntry: success", entryId);
      queryClient.setQueryData<BalanceResponse>(BALANCE_QUERY_KEYS.balance(), (oldData) => {
        if (!oldData) return oldData;

        const entryToDelete = oldData.entries.find((e) => e.entryId === entryId);
        if (!entryToDelete) return oldData;

        return {
          ...oldData,
          entries: oldData.entries.filter((e) => e.entryId !== entryId),
          runningBalance: oldData.runningBalance - entryToDelete.amount,
        };
      });
    },
    onError: (error: Error, entryId) => {
      console.error("useDeleteBalanceEntry: error deleting", entryId, error);
      Alert.alert("Error", `Failed to delete balance entry: ${error.message}`);
    },
  });
};

/**
 * Hook to create a new recurring balance template.
 * @returns A mutation function to create a new template.
 */
export const useCreateBalanceTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newTemplate: CreateTemplateRequest) => {
      console.log("useCreateBalanceTemplate: creating template", newTemplate);
      return balanceService.createTemplate(newTemplate);
    },
    onSuccess: (newTemplate) => {
      console.log("useCreateBalanceTemplate: success", newTemplate);
      const balanceKey = BALANCE_QUERY_KEYS.balance();
      const templatesKey = BALANCE_QUERY_KEYS.templates();

      // Update main balance query if it exists
      queryClient.setQueryData<BalanceResponse>(balanceKey, (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          templates: [...oldData.templates, newTemplate],
        };
      });

      // Update dedicated templates query if it exists
      queryClient.setQueryData<ApiRecurringTemplate[]>(templatesKey, (oldData) =>
        oldData ? [...oldData, newTemplate] : [newTemplate],
      );
    },
    onError: (error: Error) => {
      console.error("useCreateBalanceTemplate: error", error);
      Alert.alert("Error", `Failed to create template: ${error.message}`);
    },
  });
};

/**
 * Hook to update an existing recurring balance template.
 * @returns A mutation function to update a template.
 */
export const useUpdateBalanceTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, data }: { templateId: string; data: UpdateTemplateRequest }) => {
      console.log("useUpdateBalanceTemplate: updating template", templateId, data);
      return balanceService.updateTemplate(templateId, data);
    },
    onSuccess: (updatedTemplate) => {
      console.log("useUpdateBalanceTemplate: success", updatedTemplate);
      const balanceKey = BALANCE_QUERY_KEYS.balance();
      const templatesKey = BALANCE_QUERY_KEYS.templates();

      const update = (templates: ApiRecurringTemplate[]) =>
        templates.map((t) => (t.entryId === updatedTemplate.entryId ? updatedTemplate : t));

      queryClient.setQueryData<BalanceResponse>(balanceKey, (oldData) => {
        if (!oldData) return oldData;
        return { ...oldData, templates: update(oldData.templates) };
      });

      queryClient.setQueryData<ApiRecurringTemplate[]>(templatesKey, (oldData) =>
        oldData ? update(oldData) : undefined,
      );
    },
    onError: (error: Error, variables) => {
      console.error("useUpdateBalanceTemplate: error updating", variables.templateId, error);
      Alert.alert("Error", `Failed to update template: ${error.message}`);
    },
  });
};

/**
 * Hook to delete a recurring balance template.
 * @returns A mutation function to delete a template.
 */
export const useDeleteBalanceTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => {
      console.log("useDeleteBalanceTemplate: deleting template", templateId);
      return balanceService.deleteTemplate(templateId);
    },
    onSuccess: (_, templateId) => {
      console.log("useDeleteBalanceTemplate: success", templateId);
      const balanceKey = BALANCE_QUERY_KEYS.balance();
      const templatesKey = BALANCE_QUERY_KEYS.templates();

      const filterOut = (templates: ApiRecurringTemplate[]) =>
        templates.filter((t) => t.entryId !== templateId);

      queryClient.setQueryData<BalanceResponse>(balanceKey, (oldData) => {
        if (!oldData) return oldData;
        return { ...oldData, templates: filterOut(oldData.templates) };
      });

      queryClient.setQueryData<ApiRecurringTemplate[]>(templatesKey, (oldData) =>
        oldData ? filterOut(oldData) : undefined,
      );
    },
    onError: (error: Error, templateId) => {
      console.error("useDeleteBalanceTemplate: error deleting", templateId, error);
      Alert.alert("Error", `Failed to delete template: ${error.message}`);
    },
  });
};

/**
 * Hook that returns a function to invalidate all balance-related queries.
 * @returns An object with a function to invalidate balance queries.
 */
export const useInvalidateBalance = () => {
  const queryClient = useQueryClient();

  return {
    invalidate: () => {
      console.log("useInvalidateBalance: invalidating all balance queries");
      return queryClient.invalidateQueries({
        queryKey: BALANCE_QUERY_KEYS.balance(),
      });
    },
  };
};
