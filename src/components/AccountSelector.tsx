"use client";

import { Trans } from "@lingui/react";
import type { Address } from "viem";
import { useConnectedAccounts } from "@/hooks/useConnectedAccounts";
import { truncateAddress } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AccountSelector() {
  const {
    addresses,
    selectedAddress,
    activeAddress,
    isConnected,
    switchSelectedAddress,
    requestAccountSelection,
  } = useConnectedAccounts();

  console.log("[Tip] addresses === ", addresses);

  if (!isConnected || addresses.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={selectedAddress ?? ""}
        onValueChange={(val) => switchSelectedAddress(val as Address)}
      >
        <SelectTrigger className="w-[200px] h-9 font-mono text-xs">
          <SelectValue placeholder="Select account" />
        </SelectTrigger>
        <SelectContent>
          {addresses.map((addr) => (
            <SelectItem key={addr} value={addr} className="py-2.5 pr-3">
              <div className="flex items-center gap-2">
                {/* Colored dot: green = wallet active, blue = app selected, gray = other */}
                <span
                  className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                    addr === activeAddress
                      ? "bg-emerald-500"
                      : addr === selectedAddress
                        ? "bg-primary"
                        : "bg-muted-foreground/30"
                  }`}
                />
                <span className="font-mono text-xs">
                  {truncateAddress(addr, 6)}
                </span>
                {addr === activeAddress && (
                  <span className="ml-auto text-[10px] text-emerald-500 font-medium">
                    active
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
