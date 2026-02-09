"use client";

import { Trans } from "@lingui/react";
import Header from "@/components/Header";
import TransferForm from "@/components/TransferForm";
import { useConnectedAccounts } from "@/hooks/useConnectedAccounts";

export default function HomePage() {
  const { isConnected } = useConnectedAccounts();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        {isConnected ? (
          <TransferForm />
        ) : (
          <div className="text-center space-y-4 max-w-md">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              <Trans id="app.title" message="EVM Multi-Account Tester" />
            </h1>
            <p className="text-muted-foreground">
              <Trans
                id="app.description"
                message="Connect your wallet and explore all authorized accounts. Switch between them to verify multi-account support."
              />
            </p>
            <div className="pt-4 text-muted-foreground/60 space-y-2">
              <p className="text-sm">
                <Trans
                  id="hint.connect"
                  message="Connect a wallet that supports multiple accounts (e.g. MetaMask) to get started."
                />
              </p>
              <p className="text-xs">
                <Trans
                  id="hint.tip"
                  message="Tip: In MetaMask, you can authorize multiple accounts when connecting to a dApp."
                />
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
