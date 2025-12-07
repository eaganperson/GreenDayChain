//////////////////////////////////////////////////////////////////////////
//
// WARNING!!
// ALWAYS USE DYNAMIC IMPORT TO AVOID INCLUDING THE ENTIRE MOCK LIB IN PROD BUNDLE!!
//
//////////////////////////////////////////////////////////////////////////

import { JsonRpcProvider, Contract } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";
import { FhevmInstance } from "../../fhevmTypes";

export const fhevmMockCreateInstance = async (parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: {
    ACLAddress: `0x${string}`;
    InputVerifierAddress: `0x${string}`;
    KMSVerifierAddress: `0x${string}`;
  };
}): Promise<FhevmInstance> => {
  const provider = new JsonRpcProvider(parameters.rpcUrl);

  // dynamically fetch verifyingContractAddressInputVerification from the InputVerifier domain
  const inputVerifierContract = new Contract(
    parameters.metadata.InputVerifierAddress,
    [
      "function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])"
    ],
    provider
  );
  const domain = await inputVerifierContract.eip712Domain();
  const verifyingContractAddressInputVerification = domain[4] as `0x${string}`;
  const domainChainId = Number(domain[3]);

  // fetch KMSVerifier EIP712 domain to get verifyingContract for decryption
  const kmsVerifierContract = new Contract(
    parameters.metadata.KMSVerifierAddress,
    [
      "function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])"
    ],
    provider
  );
  const kmsDomain = await kmsVerifierContract.eip712Domain();
  const verifyingContractAddressDecryption = kmsDomain[4] as `0x${string}`;

  const instance = await (MockFhevmInstance as any).create(
    provider,
    provider,
    {
      aclContractAddress: parameters.metadata.ACLAddress,
      chainId: parameters.chainId,
      gatewayChainId: domainChainId, // must match EIP712 domain chainId
      inputVerifierContractAddress: parameters.metadata.InputVerifierAddress,
      kmsContractAddress: parameters.metadata.KMSVerifierAddress,
      // some versions of mock-utils expect this on config (3rd arg)
      verifyingContractAddressInputVerification,
      verifyingContractAddressDecryption
    },
    {
      inputVerifierProperties: {
        verifyingContractAddressInputVerification
      },
      kmsVerifierProperties: {
        verifyingContractAddressDecryption
      }
    }
  );
  return instance as unknown as FhevmInstance;
};


