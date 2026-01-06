/**
 * Filter Context for TiltedTrades Mobile
 *
 * Provides global state for broker/account filtering across the app.
 * Persists selections to AsyncStorage for session continuity.
 *
 * This is an MVP version - will be enhanced when API hooks are implemented.
 */
import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
  useMemo,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";

const FILTER_STORAGE_KEY = "tiltedtrades_filters";

// --- TYPE DEFINITIONS ---

interface BrokerInfo {
  broker: string;
  displayName: string;
  tradeCount: number;
}

interface AccountInfo {
  broker: string;
  account: string;
  tradeCount: number;
}

interface FilterState {
  selectedBrokers: string[];
  selectedAccounts: string[];
  isLoading: boolean;
}

export interface FilterContextValue extends FilterState {
  // Setters
  setSelectedBrokers: (brokers: string[]) => void;
  setSelectedAccounts: (accounts: string[]) => void;

  // Toggle helpers
  toggleBroker: (broker: string) => void;
  toggleAccount: (account: string) => void;

  // Bulk operations
  selectAllBrokers: () => void;
  selectAllAccounts: () => void;
  clearAllFilters: () => void;

  // Data for filter UI (MVP: empty arrays, will be populated by API hooks later)
  availableBrokers: BrokerInfo[];
  availableAccounts: AccountInfo[];

  // Helpers
  hasActiveFilters: boolean;
  isBrokerSelected: (broker: string) => boolean;
  isAccountSelected: (account: string) => boolean;
}

type FilterAction =
  | { type: "SET_LOADING"; payload: boolean }
  | {
      type: "SET_FILTERS";
      payload: { selectedBrokers?: string[]; selectedAccounts?: string[] };
    };

// --- INITIAL STATE ---

const initialState: FilterState = {
  selectedBrokers: [],
  selectedAccounts: [],
  isLoading: true,
};

// --- REDUCER ---

const filterReducer = (state: FilterState, action: FilterAction): FilterState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_FILTERS":
      return { ...state, ...action.payload, isLoading: false };
    default:
      return state;
  }
};

// --- CONTEXT ---

const FilterContext = createContext<FilterContextValue | undefined>(undefined);

// --- PROVIDER ---

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(filterReducer, initialState);
  const queryClient = useQueryClient();

  // MVP: Empty arrays - will be populated when API hooks are implemented
  // TODO: Replace with useUserAccounts() and useBrokerMappings() hooks
  const availableBrokers: BrokerInfo[] = [];
  const availableAccounts: AccountInfo[] = [];

  // Load filters from AsyncStorage on initial render
  useEffect(() => {
    const loadFilters = async () => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const storedFilters = await AsyncStorage.getItem(FILTER_STORAGE_KEY);
        if (storedFilters) {
          const { selectedBrokers, selectedAccounts } = JSON.parse(storedFilters);
          dispatch({
            type: "SET_FILTERS",
            payload: { selectedBrokers, selectedAccounts },
          });
        } else {
          // If nothing is stored, initialize with empty arrays
          dispatch({
            type: "SET_FILTERS",
            payload: { selectedBrokers: [], selectedAccounts: [] },
          });
        }
      } catch (e) {
        console.error("Failed to load filters from storage", e);
        dispatch({ type: "SET_FILTERS", payload: {} }); // Still need to turn loading off
      }
    };
    loadFilters();
  }, []);

  // Persist filters to AsyncStorage whenever they change
  useEffect(() => {
    // Don't persist during initial load
    if (state.isLoading) return;

    const saveFilters = async () => {
      try {
        const filtersToSave = JSON.stringify({
          selectedBrokers: state.selectedBrokers,
          selectedAccounts: state.selectedAccounts,
        });
        await AsyncStorage.setItem(FILTER_STORAGE_KEY, filtersToSave);
        // Invalidate queries to refetch data with new filters
        await queryClient.invalidateQueries();
      } catch (e) {
        console.error("Failed to save filters to storage", e);
      }
    };
    saveFilters();
  }, [state.selectedBrokers, state.selectedAccounts, state.isLoading, queryClient]);

  // Helper to get accounts for a broker
  const getAccountsForBroker = useCallback(
    (broker: string): string[] => {
      return [
        ...new Set(availableAccounts.filter((a) => a.broker === broker).map((a) => a.account)),
      ];
    },
    [availableAccounts],
  );

  // Setters
  const setSelectedBrokers = useCallback((brokers: string[]) => {
    const uniqueBrokers = [...new Set(brokers)];
    if (uniqueBrokers.length === 0) return; // Never allow empty
    dispatch({
      type: "SET_FILTERS",
      payload: { selectedBrokers: uniqueBrokers },
    });
  }, []);

  const setSelectedAccounts = useCallback((accounts: string[]) => {
    const uniqueAccounts = [...new Set(accounts)];
    if (uniqueAccounts.length === 0) return; // Never allow empty
    dispatch({
      type: "SET_FILTERS",
      payload: { selectedAccounts: uniqueAccounts },
    });
  }, []);

  /**
   * Toggle a broker on/off
   * Rules:
   * - Cannot turn off if it's the only broker
   * - Turning ON: add broker + all its accounts
   * - Turning OFF: remove broker + its accounts
   */
  const toggleBroker = useCallback(
    (broker: string) => {
      const { selectedBrokers, selectedAccounts } = state;
      const isBrokerOn = selectedBrokers.includes(broker);
      const brokerAccounts = getAccountsForBroker(broker);

      if (isBrokerOn) {
        // Prevent deselecting the last broker
        if (selectedBrokers.length === 1) return;

        const newSelectedBrokers = selectedBrokers.filter((b) => b !== broker);
        const newSelectedAccounts = selectedAccounts.filter((a) => !brokerAccounts.includes(a));

        dispatch({
          type: "SET_FILTERS",
          payload: {
            selectedBrokers: newSelectedBrokers,
            selectedAccounts: newSelectedAccounts,
          },
        });
      } else {
        // Add broker and all its accounts
        const newSelectedBrokers = [...selectedBrokers, broker];
        const newSelectedAccounts = [...new Set([...selectedAccounts, ...brokerAccounts])];

        dispatch({
          type: "SET_FILTERS",
          payload: {
            selectedBrokers: newSelectedBrokers,
            selectedAccounts: newSelectedAccounts,
          },
        });
      }
    },
    [state, getAccountsForBroker],
  );

  /**
   * Toggle an account on/off
   * Rules:
   * - Cannot turn off if it's the last account
   */
  const toggleAccount = useCallback(
    (account: string) => {
      const { selectedAccounts } = state;
      const isAccountOn = selectedAccounts.includes(account);

      if (isAccountOn) {
        // Prevent deselecting the last account
        if (selectedAccounts.length === 1) return;
        const newSelectedAccounts = selectedAccounts.filter((a) => a !== account);
        dispatch({
          type: "SET_FILTERS",
          payload: { selectedAccounts: newSelectedAccounts },
        });
      } else {
        const newSelectedAccounts = [...selectedAccounts, account];
        dispatch({
          type: "SET_FILTERS",
          payload: { selectedAccounts: newSelectedAccounts },
        });
      }
    },
    [state.selectedAccounts],
  );

  // Bulk operations
  const selectAllBrokers = useCallback(() => {
    const allBrokers = availableBrokers.map((b) => b.broker);
    if (allBrokers.length > 0) {
      dispatch({
        type: "SET_FILTERS",
        payload: { selectedBrokers: allBrokers },
      });
    }
  }, [availableBrokers]);

  const selectAllAccounts = useCallback(() => {
    const allAccounts = [...new Set(availableAccounts.map((a) => a.account))];
    if (allAccounts.length > 0) {
      dispatch({
        type: "SET_FILTERS",
        payload: { selectedAccounts: allAccounts },
      });
    }
  }, [availableAccounts]);

  const clearAllFilters = useCallback(() => {
    // "Clear" means select all (reset to default showing all data)
    const allBrokers = availableBrokers.map((b) => b.broker);
    const allAccounts = [...new Set(availableAccounts.map((a) => a.account))];
    dispatch({
      type: "SET_FILTERS",
      payload: { selectedBrokers: allBrokers, selectedAccounts: allAccounts },
    });
  }, [availableBrokers, availableAccounts]);

  // Helper checks
  const hasActiveFilters = useMemo(() => {
    return (
      (state.selectedBrokers.length > 0 &&
        state.selectedBrokers.length < availableBrokers.length) ||
      (state.selectedAccounts.length > 0 &&
        state.selectedAccounts.length < availableAccounts.length)
    );
  }, [
    state.selectedBrokers,
    state.selectedAccounts,
    availableBrokers.length,
    availableAccounts.length,
  ]);

  const isBrokerSelected = useCallback(
    (broker: string) => state.selectedBrokers.includes(broker),
    [state.selectedBrokers],
  );

  const isAccountSelected = useCallback(
    (account: string) => state.selectedAccounts.includes(account),
    [state.selectedAccounts],
  );

  const value = useMemo<FilterContextValue>(
    () => ({
      ...state,
      // Setters
      setSelectedBrokers,
      setSelectedAccounts,
      // Toggle helpers
      toggleBroker,
      toggleAccount,
      // Bulk operations
      selectAllBrokers,
      selectAllAccounts,
      clearAllFilters,
      // Data for filter UI
      availableBrokers,
      availableAccounts,
      // Helpers
      hasActiveFilters,
      isBrokerSelected,
      isAccountSelected,
    }),
    [
      state,
      setSelectedBrokers,
      setSelectedAccounts,
      toggleBroker,
      toggleAccount,
      selectAllBrokers,
      selectAllAccounts,
      clearAllFilters,
      availableBrokers,
      availableAccounts,
      hasActiveFilters,
      isBrokerSelected,
      isAccountSelected,
    ],
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
};

// --- HOOK ---

export const useFilters = (): FilterContextValue => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error("useFilters must be used within a FilterProvider");
  }
  return context;
};

export default FilterContext;
