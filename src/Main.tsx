/**
 * Main Application Component
 * Sets up providers including query persistence and offline support
 * TiltedTrades Mobile
 */

import React from "react";
import { QueryClient, QueryCache, MutationCache } from "@tanstack/react-query";
import {
  PersistQueryClientProvider,
} from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorProvider, useError, getQueryErrorHandler } from "./contexts/ErrorContext";
import RootNavigator from "./navigation/RootNavigator";
import { FilterProvider } from "./contexts";
import { OfflineBanner } from "./components/common/OfflineBanner";

const QueryProviderWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setError } = useError();

  const asyncStoragePersister = createAsyncStoragePersister({
    storage: AsyncStorage,
    key: "TILTEDTRADES_QUERY_CACHE",
  });

  const queryClient = React.useMemo(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: getQueryErrorHandler(setError),
        }),
        mutationCache: new MutationCache({
          onError: getQueryErrorHandler(setError),
        }),
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: Infinity,
            gcTime: 24 * 60 * 60 * 1000, // 24 hours
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
          },
          mutations: {
            retry: false,
          },
        },
      }),
    [setError],
  );

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister, maxAge: 24 * 60 * 60 * 1000 }}
    >
      {children}
    </PersistQueryClientProvider>
  );
};

const Main: React.FC = () => {
  return (
    <AuthProvider>
      <ErrorProvider>
        <QueryProviderWrapper>
          <FilterProvider>
            <RootNavigator />
            <OfflineBanner />
          </FilterProvider>
        </QueryProviderWrapper>
      </ErrorProvider>
    </AuthProvider>
  );
};

export default Main;
