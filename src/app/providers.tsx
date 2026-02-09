"use client";

import { type ReactNode, useEffect, useState } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { I18nProvider } from "@lingui/react";
import { i18n } from "@lingui/core";
import { wagmiConfig } from "@/config/wagmi";
import { defaultLocale, loadCatalog } from "@/config/i18n";

import "@rainbow-me/rainbowkit/styles.css";

const queryClient = new QueryClient();

interface IProviderProps {
  children: ReactNode;
}

export default function Providers({ children }: IProviderProps) {
  const [isI18nReady, setIsI18nReady] = useState(false);

  useEffect(() => {
    loadCatalog(defaultLocale).then(() => {
      setIsI18nReady(true);
    });
  }, []);

  if (!isI18nReady) {
    return null;
  }

  return (
    <I18nProvider i18n={i18n}>
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider
            theme={darkTheme({
              accentColor: "#3b82f6",
              accentColorForeground: "white",
              borderRadius: "medium",
            })}
          >
            {children}
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </I18nProvider>
  );
}
