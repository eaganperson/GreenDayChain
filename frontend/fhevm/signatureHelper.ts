import { ethers } from "ethers";
import { FhevmDecryptionSignature, GenericStringStorage } from "./FhevmDecryptionSignature";
import { FhevmInstance } from "./fhevmTypes";

class LocalStringStorage implements GenericStringStorage {
  async getItem(key: string): Promise<string | null> {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  async setItem(key: string, value: string): Promise<void> {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore
    }
  }
}

export async function fhevmCreateOrLoadDecryptionSignature(
  instance: FhevmInstance,
  contractAddresses: string[],
  signer: ethers.Signer
) {
  const storage = new LocalStringStorage();
  const user = (await signer.getAddress()) as `0x${string}`;
  const cached = await FhevmDecryptionSignature.loadFromGenericStringStorage(
    storage,
    instance,
    contractAddresses,
    user
  );
  if (cached) return cached;
  const { publicKey, privateKey } = instance.generateKeypair();
  const sig = await FhevmDecryptionSignature.new(instance, contractAddresses, publicKey, privateKey, signer);
  if (sig) {
    await sig.saveToGenericStringStorage(storage, instance, contractAddresses, user, true);
  }
  return sig;
}




