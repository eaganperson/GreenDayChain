"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ethers } from "ethers";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import { GreenDayCoreABI } from "@/abi/GreenDayCoreABI";
import { GreenDayCoreAddresses } from "@/abi/GreenDayCoreAddresses";
import { fhevmCreateOrLoadDecryptionSignature } from "@/fhevm/signatureHelper";

type TimelineItem = {
  dayKey: number;
  timestamp: number;
  handle: string;
  clear?: string | number | boolean;
};

export function useGreenDay(parameters: {
  instance: FhevmInstance | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  chainId: number | undefined;
}) {
  const { instance, ethersSigner, ethersReadonlyProvider, chainId } = parameters;
  const [message, setMessage] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [combo, setCombo] = useState<number | undefined>(undefined);
  const [todayChecked, setTodayChecked] = useState<boolean>(false);
  const [timeline, setTimeline] = useState<{ items: TimelineItem[]; handles: string[] }>({
    items: [],
    handles: []
  });
  const ref = useRef({ isBusy: false });

  const contractInfo = useMemo(() => {
    if (!chainId) return { address: undefined, abi: GreenDayCoreABI.abi };
    const entry = GreenDayCoreAddresses[chainId.toString() as keyof typeof GreenDayCoreAddresses];
    return {
      address: (entry?.address || undefined) as `0x${string}` | undefined,
      abi: GreenDayCoreABI.abi
    };
  }, [chainId]);

  const contractAddress = contractInfo.address;

  const refreshState = useCallback(async () => {
    if (!ethersReadonlyProvider || !contractAddress || !chainId) return;
    try {
      const s = await (ethersReadonlyProvider as any).getSigner?.();
      const address = s ? await s.getAddress() : undefined;
      if (!address) return;
      const contract = new ethers.Contract(contractAddress, contractInfo.abi, ethersReadonlyProvider);
      const [today, comboDays] = await Promise.all([
        contract.todayDayKey(),
        contract.comboDays(address)
      ]);
      setCombo(Number(comboDays));
      const checked = await contract.hasCheckedIn(address, Number(today));
      setTodayChecked(Boolean(checked));

      // build recent 7 days timeline
      const items: TimelineItem[] = [];
      const handles: string[] = [];
      for (let i = 0; i < 7; i++) {
        const d = Number(today) - i;
        const has = await contract.hasCheckedIn(address, d);
        if (!has) continue;
        const [ts, handle] = await contract.getRecord(address, d);
        const h = String(handle);
        items.push({ dayKey: d, timestamp: Number(ts), handle: h });
        if (h && h !== ethers.ZeroHash) handles.push(h);
      }
      setTimeline({ items, handles });
    } catch (e) {
      setMessage("Failed to refresh state: " + String(e));
    }
  }, [ethersReadonlyProvider, contractAddress, chainId, contractInfo.abi]);

  const checkIn = useCallback(
    async (action: number) => {
      if (ref.current.isBusy) return;
      if (!instance || !ethersSigner || !contractAddress) return;
      ref.current.isBusy = true;
      setIsBusy(true);
      setMessage("Preparing encryption...");
      try {
        const input = instance.createEncryptedInput(contractAddress, ethersSigner.address);
        input.add8(action);
        const enc = await input.encrypt();
        const contract = new ethers.Contract(contractAddress, contractInfo.abi, ethersSigner);
        setMessage("Sending transaction...");
        const tx = await contract.checkIn(enc.handles[0], enc.inputProof);
        await tx.wait();
        setMessage("Check-in successful!");
        await refreshState();
      } catch (e) {
        setMessage("Check-in failed: " + String(e));
      } finally {
        ref.current.isBusy = false;
        setIsBusy(false);
      }
    },
    [instance, ethersSigner, contractAddress, contractInfo.abi, refreshState]
  );

  const decryptTimeline = useCallback(async () => {
    if (ref.current.isBusy) return;
    if (!instance || !ethersSigner || !contractAddress) return;
    if (!timeline.handles.length) return;
    ref.current.isBusy = true;
    setIsBusy(true);
    setMessage("Preparing decryption...");
    try {
      const sig = await fhevmCreateOrLoadDecryptionSignature(instance, [contractAddress], ethersSigner);
      if (!sig) {
        setMessage("Unable to generate decryption signature");
        return;
      }
      const targets = timeline.items.map((it) => ({
        handle: it.handle,
        contractAddress
      }));
      const res = await instance.userDecrypt(
        targets,
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      const mapped = timeline.items.map((it) => ({
        ...it,
        clear: res[it.handle]
      }));
      setTimeline({ items: mapped, handles: timeline.handles });
      setMessage("Decryption complete");
    } catch (e) {
      setMessage("Decryption failed: " + String(e));
    } finally {
      ref.current.isBusy = false;
      setIsBusy(false);
    }
  }, [instance, ethersSigner, contractAddress, timeline]);

  return {
    contractAddress,
    combo,
    todayChecked,
    timeline,
    refreshState,
    checkIn,
    decryptTimeline,
    isBusy,
    message
  };
}




