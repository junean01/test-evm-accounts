"use client";

import { useCallback, useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits, type Address, isAddress } from "viem";
import { ERC20_ABI } from "@/config/abi";
import type { IToken } from "@/config/tokens";

type ITransferStatus = "idle" | "validating" | "confirming" | "pending" | "success" | "error";

interface ITransferError {
  message: string;
}

interface IUseTokenTransferReturn {
  /** Execute the transfer */
  transfer: (toAddress: string, amount: string) => void;
  /** Current transfer status */
  status: ITransferStatus;
  /** Error message if any */
  error: ITransferError | null;
  /** Transaction hash after submission */
  txHash: Address | undefined;
  /** Whether the transaction is being processed */
  isPending: boolean;
  /** Whether the transaction was successful */
  isSuccess: boolean;
  /** Reset the state for a new transfer */
  reset: () => void;
}

export function useTokenTransfer(
  token: IToken | undefined,
  fromAddress: Address | undefined
): IUseTokenTransferReturn {
  const [status, setStatus] = useState<ITransferStatus>("idle");
  const [error, setError] = useState<ITransferError | null>(null);

  const {
    writeContract,
    data: txHash,
    isPending: isWritePending,
    reset: resetWrite,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({
      hash: txHash,
    });

  const transfer = useCallback(
    (toAddress: string, amount: string) => {
      // Reset previous state
      setError(null);

      // Validate inputs
      if (!token) {
        setError({ message: "Please select a token" });
        setStatus("error");
        return;
      }

      if (!fromAddress) {
        setError({ message: "No account selected" });
        setStatus("error");
        return;
      }

      if (!toAddress || !isAddress(toAddress)) {
        setError({ message: "Invalid recipient address" });
        setStatus("error");
        return;
      }

      if (!amount || Number(amount) <= 0) {
        setError({ message: "Amount must be greater than 0" });
        setStatus("error");
        return;
      }

      // Parse amount with correct decimals
      let parsedAmount: bigint;
      try {
        parsedAmount = parseUnits(amount, token.decimals);
      } catch {
        setError({ message: "Invalid amount format" });
        setStatus("error");
        return;
      }

      setStatus("confirming");

      writeContract(
        {
          address: token.address,
          abi: ERC20_ABI,
          functionName: "transfer",
          args: [toAddress as Address, parsedAmount],
          account: fromAddress,
          chain: { id: token.chainId } as Parameters<typeof writeContract>[0]["chain"],
        },
        {
          onSuccess: () => {
            setStatus("pending");
          },
          onError: (err) => {
            const msg =
              err.message.includes("User rejected")
                ? "Transaction rejected by user"
                : err.message.slice(0, 120);
            setError({ message: msg });
            setStatus("error");
          },
        }
      );
    },
    [token, fromAddress, writeContract]
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    resetWrite();
  }, [resetWrite]);

  // Derive combined status
  const derivedStatus: ITransferStatus = isSuccess
    ? "success"
    : isConfirming
    ? "pending"
    : isWritePending
    ? "confirming"
    : status;

  return {
    transfer,
    status: derivedStatus,
    error,
    txHash,
    isPending: isWritePending || isConfirming,
    isSuccess,
    reset,
  };
}
