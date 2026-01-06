/**
 * useNetworkStatus Hook
 * Monitor network connectivity for offline support
 * TiltedTrades Mobile
 */

import { useState, useEffect } from "react";
import NetInfo, { NetInfoState, NetInfoStateType } from "@react-native-community/netinfo";

/**
 * Represents the network status information.
 */
export interface NetworkStatus {
  /** Whether the device is connected to a network. */
  isConnected: boolean | null;
  /** Whether the internet is reachable. */
  isInternetReachable: boolean | null;
  /** The type of network connection. */
  networkType: NetInfoStateType | null;
  /** Computed property: true if isConnected is false or isInternetReachable is false. */
  isOffline: boolean;
}

/**
 * A React hook that monitors the network status of the device.
 *
 * @returns {NetworkStatus} An object containing the current network status.
 */
export const useNetworkStatus = (): NetworkStatus => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isConnected: null,
    isInternetReachable: null,
    networkType: null,
    isOffline: true,
  });

  useEffect(() => {
    // Fetch initial network state
    const fetchInitialState = async () => {
      const state = await NetInfo.fetch();
      handleStateChange(state);
    };

    const handleStateChange = (state: NetInfoState) => {
      const { isConnected, isInternetReachable, type } = state;
      setNetworkStatus({
        isConnected: isConnected,
        isInternetReachable: isInternetReachable ?? null,
        networkType: type,
        isOffline: !isConnected || !isInternetReachable,
      });
    };

    fetchInitialState();

    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener(handleStateChange);

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  return networkStatus;
};
