import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import {
  mainnet,
  sepolia,
  polygon,
  arbitrum,
  optimism,
  bscTestnet,
} from "wagmi/chains";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";

export const wagmiConfig = getDefaultConfig({
  appName: "Test EVM Accounts",
  projectId,
  chains: [sepolia, bscTestnet],
  ssr: true,
});
