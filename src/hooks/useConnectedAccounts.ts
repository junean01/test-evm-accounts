"use client";

import { useEffect, useCallback } from "react";
import { useAccount } from "wagmi";
import type { Address } from "viem";
import { useAccountStore } from "@/store/useAccountStore";

interface IUseConnectedAccountsReturn {
  /** All authorized addresses from the connected wallet */
  addresses: readonly Address[];
  /** The currently selected address (app-level) */
  selectedAddress: Address | undefined;
  /** The wallet's active address */
  activeAddress: Address | undefined;
  /** Whether a wallet is connected */
  isConnected: boolean;
  /** The connected connector */
  connector: ReturnType<typeof useAccount>["connector"];
  /** Switch the app's selected address */
  switchSelectedAddress: (address: Address) => void;
  /** Request the wallet to re-select accounts (triggers wallet UI) */
  requestAccountSelection: () => Promise<void>;
}

export function useConnectedAccounts(): IUseConnectedAccountsReturn {
  const { address, addresses, isConnected, connector } = useAccount();
  const { selectedAddress, setSelectedAddress, reset } = useAccountStore();

  // Sync selected address with wallet's active address on initial connect
  useEffect(() => {
    if (isConnected && address && !selectedAddress) {
      setSelectedAddress(address);
    }
  }, [isConnected, address, selectedAddress, setSelectedAddress]);

  // Reset store when disconnected
  useEffect(() => {
    if (!isConnected) {
      reset();
    }
  }, [isConnected, reset]);

  const switchSelectedAddress = useCallback(
    (newAddress: Address) => {
      setSelectedAddress(newAddress);
    },
    [setSelectedAddress]
  );

  /**
   * Request the wallet to show its account selection UI.
   * This uses wallet_requestPermissions to trigger MetaMask (or similar)
   * to re-show its account picker, allowing users to authorize additional
   * accounts or change the primary account.
   */
  const requestAccountSelection = useCallback(async () => {
    if (!connector) return;

    try {
      const provider = (await connector.getProvider()) as {
        request: (args: {
          method: string;
          params: Array<Record<string, Record<string, never>>>;
        }) => Promise<unknown>;
      };

      await provider.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
    } catch (error) {
      // User rejected or wallet doesn't support this method
      console.warn("Account selection request failed:", error);
    }
  }, [connector]);

  return {
    addresses: addresses ?? [],
    selectedAddress,
    activeAddress: address,
    isConnected,
    connector,
    switchSelectedAddress,
    requestAccountSelection,
  };
}
