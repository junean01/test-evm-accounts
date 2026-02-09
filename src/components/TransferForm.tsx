"use client";

import { useState, useCallback, useEffect } from "react";
import { Trans } from "@lingui/react";
import { useChainId, useSwitchChain } from "wagmi";
import { sepolia } from "wagmi/chains";
import type { IToken } from "@/config/tokens";
import { getTokensByChainId } from "@/config/tokens";
import { useConnectedAccounts } from "@/hooks/useConnectedAccounts";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useTokenTransfer } from "@/hooks/useTokenTransfer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TokenSelector from "@/components/TokenSelector";

export default function TransferForm() {
  const { isConnected, selectedAddress } = useConnectedAccounts();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  const [selectedToken, setSelectedToken] = useState<IToken | undefined>();
  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");

  const tokens = getTokensByChainId(chainId);
  const { formatted: balance, isLoading: isBalanceLoading, refetch: refetchBalance } =
    useTokenBalance(selectedToken, selectedAddress);
  const { transfer, status, error, txHash, isPending, isSuccess, reset } =
    useTokenTransfer(selectedToken, selectedAddress);

  // Auto-select first token when tokens change
  useEffect(() => {
    if (tokens.length > 0 && !selectedToken) {
      setSelectedToken(tokens[0]);
    }
  }, [tokens, selectedToken]);

  // Reset selected token when chain changes
  useEffect(() => {
    setSelectedToken(undefined);
  }, [chainId]);

  // Refetch balance after successful transfer
  useEffect(() => {
    if (isSuccess) {
      refetchBalance();
    }
  }, [isSuccess, refetchBalance]);

  const handleTransfer = useCallback(() => {
    transfer(toAddress, amount);
  }, [transfer, toAddress, amount]);

  const handleReset = useCallback(() => {
    setToAddress("");
    setAmount("");
    reset();
  }, [reset]);

  const handleMaxClick = useCallback(() => {
    setAmount(balance);
  }, [balance]);

  if (!isConnected || !selectedAddress) {
    return null;
  }

  const isOnSepolia = chainId === sepolia.id;

  return (
    <div className="w-full max-w-lg space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          <Trans id="transfer.title" message="Transfer Token" />
        </h2>
        {!isOnSepolia && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => switchChain({ chainId: sepolia.id })}
          >
            <Trans id="transfer.switch.sepolia" message="Switch to Sepolia" />
          </Button>
        )}
      </div>

      {!isOnSepolia ? (
        <div className="rounded-lg border border-border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">
            <Trans
              id="transfer.wrong.chain"
              message="Please switch to Sepolia network to use token transfer."
            />
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card p-5 space-y-5">
          {/* Token Selector */}
          <TokenSelector
            tokens={tokens}
            selectedToken={selectedToken}
            onSelect={setSelectedToken}
          />

          {/* To Address */}
          <div className="space-y-1.5">
            <Label>
              <Trans id="transfer.to" message="Recipient Address" />
            </Label>
            <Input
              placeholder="0x..."
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              className="font-mono text-sm"
              disabled={isPending}
            />
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>
                <Trans id="transfer.amount" message="Amount" />
              </Label>
              {selectedToken && (
                <span className="text-xs text-muted-foreground">
                  <Trans id="transfer.balance" message="Balance" />
                  {": "}
                  {isBalanceLoading ? (
                    <span className="inline-block w-12 h-3 rounded bg-muted-foreground/20 animate-pulse align-middle" />
                  ) : (
                    <span className="font-mono font-medium text-foreground">
                      {balance} {selectedToken.symbol}
                    </span>
                  )}
                </span>
              )}
            </div>
            <div className="relative">
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0.0"
                value={amount}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^[0-9]*\.?[0-9]*$/.test(val)) {
                    setAmount(val);
                  }
                }}
                className="font-mono text-sm pr-20"
                disabled={isPending}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleMaxClick}
                disabled={isPending}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10"
              >
                MAX
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
              {error.message}
            </div>
          )}

          {/* Success Message */}
          {isSuccess && txHash && (
            <div className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 space-y-1">
              <p className="text-sm font-medium text-emerald-500">
                <Trans id="transfer.success" message="Transfer successful!" />
              </p>
              <p className="text-xs font-mono text-emerald-400/80 break-all">
                Tx: {txHash}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            {isSuccess ? (
              <Button onClick={handleReset} className="flex-1">
                <Trans id="transfer.new" message="New Transfer" />
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleTransfer}
                  disabled={isPending || !selectedToken || !toAddress || !amount}
                  className="flex-1"
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      {status === "confirming" ? (
                        <Trans id="transfer.confirming" message="Confirm in wallet..." />
                      ) : (
                        <Trans id="transfer.pending" message="Processing..." />
                      )}
                    </span>
                  ) : (
                    <Trans id="transfer.send" message="Send" />
                  )}
                </Button>
                {status === "error" && (
                  <Button variant="outline" onClick={handleReset}>
                    <Trans id="transfer.reset" message="Reset" />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
