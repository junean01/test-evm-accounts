"use client";

import { Trans } from "@lingui/react";
import type { IToken } from "@/config/tokens";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ITokenSelectorProps {
  tokens: IToken[];
  selectedToken: IToken | undefined;
  onSelect: (token: IToken) => void;
}

export default function TokenSelector({
  tokens,
  selectedToken,
  onSelect,
}: ITokenSelectorProps) {
  if (tokens.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-2">
        <Trans
          id="token.none"
          message="No tokens available on this network"
        />
      </div>
    );
  }

  const handleValueChange = (value: string) => {
    if (!value) return;
    const token = tokens.find((t) => t.address === value);
    if (token) {
      onSelect(token);
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        <Trans id="token.select.label" message="Select Token" />
      </Label>
      <ToggleGroup
        type="single"
        value={selectedToken?.address ?? ""}
        onValueChange={handleValueChange}
      >
        {tokens.map((token) => (
          <ToggleGroupItem key={token.address} value={token.address}>
            {token.symbol}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
