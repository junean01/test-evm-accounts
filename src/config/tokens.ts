import type { Address } from "viem";
import { sepolia } from "wagmi/chains";

export interface IToken {
  symbol: string;
  address: Address;
  decimals: number;
  chainId: number;
}

/**
 * Supported tokens on Sepolia testnet
 */
export const SEPOLIA_TOKENS: IToken[] = [
  {
    symbol: "WBTC",
    address: "0x7a9689202fdde4c2091b480c70513184b2f8555c",
    decimals: 8,
    chainId: sepolia.id,
  },
];

/**
 * Get all tokens for a given chain
 */
export function getTokensByChainId(chainId: number): IToken[] {
  if (chainId === sepolia.id) {
    return SEPOLIA_TOKENS;
  }
  return [];
}
