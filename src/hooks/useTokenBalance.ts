"use client";

import { useReadContract } from "wagmi";
import { formatUnits, type Address } from "viem";
import { ERC20_ABI } from "@/config/abi";
import type { IToken } from "@/config/tokens";

interface IUseTokenBalanceReturn {
  /** Raw balance in wei */
  rawBalance: bigint | undefined;
  /** Formatted balance with token decimals */
  formatted: string;
  /** Whether the balance is loading */
  isLoading: boolean;
  /** Whether there was an error */
  isError: boolean;
  /** Refetch the balance */
  refetch: () => void;
}

export function useTokenBalance(
  token: IToken | undefined,
  account: Address | undefined
): IUseTokenBalanceReturn {
  const {
    data: rawBalance,
    isLoading,
    isError,
    refetch,
  } = useReadContract({
    address: token?.address,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: account ? [account] : undefined,
    query: {
      enabled: Boolean(token && account),
      refetchInterval: 15_000,
    },
  });

  const formatted =
    rawBalance !== undefined && token
      ? formatUnits(rawBalance, token.decimals)
      : "0";

  return {
    rawBalance,
    formatted,
    isLoading,
    isError,
    refetch,
  };
}
