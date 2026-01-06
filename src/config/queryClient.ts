/**
 * Query Client Configuration with Persistence
 * TiltedTrades Mobile - Offline Support
 */

import { QueryClient } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PersistQueryClientOptions } from "@tanstack/react-query-persist-client";

const GC_TIME = 1000 * 60 * 60 * 24; // 24 hours

/**
 * React Query client configured for React Native.
 * Optimized for offline-first applications.
 * @see https://tanstack.com/query/v5/docs/react/guides/offline
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity, // Queries do not become stale automatically
      gcTime: GC_TIME,
      retry: 1, // Retry failed requests once
      refetchOnWindowFocus: false, // Not applicable for mobile
      refetchOnReconnect: true, // Refetch on network reconnect
    },
  },
});

/**
 * AsyncStorage persister for React Query.
 * This handles storing the query cache to the device's async storage.
 * @see https://tanstack.com/query/v5/docs/react/plugins/persist-query-client#react-native
 */
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "TILTEDTRADES_QUERY_CACHE",
});

/**
 * Options for persisting the query client.
 * This object bundles the client, persister, and caching options.
 */
export const persistOptions: PersistQueryClientOptions = {
  queryClient,
  persister: asyncStoragePersister,
  maxAge: GC_TIME,
};
