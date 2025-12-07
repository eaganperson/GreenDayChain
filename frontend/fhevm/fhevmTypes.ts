export type EIP712Type = {
  domain: Record<string, unknown>;
  primaryType: string;
  message: Record<string, unknown>;
  types: Record<string, unknown>;
};

export type FhevmInitSDKOptions = Record<string, unknown>;
export type FhevmLoadSDKType = () => Promise<void>;
export type FhevmInitSDKType = (options?: FhevmInitSDKOptions) => Promise<boolean>;

export type FhevmInstanceConfig = {
  network: string | import("ethers").Eip1193Provider;
  publicKey?: { id: string | null; data: Uint8Array | null };
  publicParams: { "2048": { publicParamsId: string; publicParams: Uint8Array } } | null;
  aclContractAddress: `0x${string}`;
  inputVerifierContractAddress: `0x${string}`;
  kmsContractAddress: `0x${string}`;
  kmsVerifierContractAddress: `0x${string}`;
  chainId: number;
  gatewayChainId: number;
};

export type FhevmInstance = {
  generateKeypair(): { publicKey: string; privateKey: string };
  createEIP712(
    publicKey: string | `0x${string}`,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ): EIP712Type;
  getPublicKey(): { publicKeyId: string; publicKey: Uint8Array };
  getPublicParams(bits: 2048): { publicParamsId: string; publicParams: Uint8Array };
  createEncryptedInput(contractAddress: string, userAddress: string): {
    add8(value: number): void;
    add32(value: number): void;
    encrypt(): Promise<{ handles: string[]; inputProof: string }>;
  };
  userDecrypt(
    targets: { handle: string; contractAddress: string }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ): Promise<Record<string, string | number | boolean>>;
};

export type FhevmRelayerSDKType = {
  __initialized__?: boolean;
  initSDK: (options?: FhevmInitSDKOptions) => Promise<boolean>;
  createInstance: (config: FhevmInstanceConfig) => Promise<FhevmInstance>;
  SepoliaConfig: FhevmInstanceConfig;
};

export type FhevmWindowType = Window & { relayerSDK: FhevmRelayerSDKType };




