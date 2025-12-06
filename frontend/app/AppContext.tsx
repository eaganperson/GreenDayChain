"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { ethers } from "ethers";
import { useFhevm } from "@/fhevm/useFhevm";
import { useGreenDay } from "@/hooks/useGreenDay";

interface AppContextType {
  // Wallet related
  provider: ethers.BrowserProvider | null;
  eip1193Provider: any | null;
  signer: ethers.JsonRpcSigner | null;
  address: string;
  chainId: number | undefined;
  isConnected: boolean;
  connect: () => Promise<void>;
  
  // FHEVM related
  instance: any;
  fhevmStatus: string;
  fhevmError: any;
  
  // GreenDay related
  contractAddress: string | undefined;
  combo: number | undefined;
  todayChecked: boolean;
  timeline: any;
  refreshState: () => void;
  checkIn: (action: number) => Promise<void>;
  decryptTimeline: () => Promise<void>;
  isBusy: boolean;
  message: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [eip1193Provider, setEip1193Provider] = useState<any | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [address, setAddress] = useState<string>("");
  const [chainId, setChainId] = useState<number | undefined>(undefined);

  useEffect(() => {
    const anyEth = (window as any).ethereum;
    if (!anyEth) return;
    setEip1193Provider(anyEth);
    const p = new ethers.BrowserProvider(anyEth);
    setProvider(p);
    // Silently restore connection
    p.send("eth_accounts", []).then(async (accounts) => {
      if (Array.isArray(accounts) && accounts.length > 0) {
        const s = await p.getSigner();
        setSigner(s);
        setAddress(await s.getAddress());
        const net = await p.getNetwork();
        setChainId(Number(net.chainId));
      }
    });
    anyEth.on?.("chainChanged", () => window.location.reload());
    anyEth.on?.("accountsChanged", () => window.location.reload());
  }, []);

  const connect = async () => {
    if (!provider) return;
    await provider.send("eth_requestAccounts", []);
    const s = await provider.getSigner();
    setSigner(s);
    setAddress(await s.getAddress());
    const net = await provider.getNetwork();
    setChainId(Number(net.chainId));
  };

  const initialMockChains = useMemo(() => ({ 31337: "http://localhost:8545" }), []);

  const {
    instance,
    status: fhevmStatus,
    error: fhevmError
  } = useFhevm({
    provider: (eip1193Provider as any) || undefined,
    chainId,
    initialMockChains,
    enabled: Boolean(eip1193Provider && chainId)
  });

  const greenDayData = useGreenDay({
    instance,
    ethersSigner: signer || undefined,
    ethersReadonlyProvider: provider || undefined,
    chainId
  });

  useEffect(() => {
    greenDayData.refreshState();
  }, [greenDayData.refreshState]);

  const value: AppContextType = {
    provider,
    eip1193Provider,
    signer,
    address,
    chainId,
    isConnected: Boolean(signer),
    connect,
    instance,
    fhevmStatus,
    fhevmError,
    ...greenDayData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

