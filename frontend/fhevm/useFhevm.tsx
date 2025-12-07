"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Eip1193Provider } from "ethers";
import { createFhevmInstance } from "@/fhevm/internal/fhevm";
import type { FhevmInstance } from "./fhevmTypes";

export function useFhevm(parameters: {
  provider: Eip1193Provider | undefined;
  chainId: number | undefined;
  enabled?: boolean;
  initialMockChains?: Record<number, string>;
}) {
  const { provider, enabled, initialMockChains } = parameters;
  const [instance, setInstance] = useState<FhevmInstance | undefined>(undefined);
  const [error, setError] = useState<unknown | undefined>(undefined);
  const [status, setStatus] = useState<
    "idle" | "sdk-loading" | "sdk-loaded" | "sdk-initializing" | "sdk-initialized" | "creating" | "ready" | "error"
  >("idle");
  const abortRef = useRef<AbortController | null>(null);

  const create = useCallback(async () => {
    if (!enabled || !provider) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setError(undefined);
    setStatus("sdk-loading");
    try {
      const inst = await createFhevmInstance({
        provider,
        mockChains: initialMockChains,
        signal: ctrl.signal,
        onStatusChange: (s) => setStatus(s)
      });
      setInstance(inst);
      setStatus("ready");
    } catch (e) {
      if ((e as any)?.name === "FhevmAbortError") return;
      setError(e);
      setStatus("error");
    }
  }, [enabled, provider, initialMockChains]);

  useEffect(() => {
    create();
    return () => abortRef.current?.abort();
  }, [create]);

  return { instance, status, error };
}




