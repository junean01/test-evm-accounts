"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Trans } from "@lingui/react";
import { useConnectedAccounts } from "@/hooks/useConnectedAccounts";
import AccountSelector from "@/components/AccountSelector";

export default function Header() {
  const { isConnected } = useConnectedAccounts();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-xl items-center justify-between px-4">
        {/* Left — Branding */}
        <span className="text-sm font-semibold tracking-tight">
          <Trans id="header.brand" message="EVM Tester" />
        </span>

        {/* Right — Account selector + Connect */}
        <div className="flex items-center gap-3">
          {isConnected && <AccountSelector />}
          <ConnectButton
            showBalance={false}
            chainStatus="icon"
            accountStatus={{ smallScreen: "avatar", largeScreen: "avatar" }}
          />
        </div>
      </div>
    </header>
  );
}
