# GreenDayChain - FHEVM DApp (Local Mock + Sepolia Relayer)

## Directory
- Contracts (action/contracts)
- Frontend (action/frontend)

## Prerequisites
- Node.js 18+
- MetaMask installed

## I. Contracts (Hardhat + FHEVM Plugin)
### 1) Install Dependencies
```
cd action/contracts
npm i
```
### 2) Local Node (with FHEVM support)
```
npx hardhat node --verbose
```
### 3) Deploy to Local
```
npm run deploy:localhost
# The output will include BadgeNFT and GreenDayCore addresses
```
### 4) Deploy to Sepolia (Optional)
```
export SEPOLIA_RPC_URL=your_rpc_url
export SEPOLIA_PRIVATE_KEY=your_private_key
npm run deploy:sepolia
```

## II. Frontend (Next 14 + Tailwind + Ethers + FHEVM SDK)
### 1) Install Dependencies
```
cd action/frontend
npm i
```
### 2) Copy WASM Files (First time only, Relayer SDK 0.3.0-5)
```
cp node_modules/@zama-fhe/relayer-sdk/dist/tfhe_bg.wasm public/
cp node_modules/@zama-fhe/relayer-sdk/dist/kms_lib_bg.wasm public/
```
### 3) Configure Contract Address
- Update the `address` field in `action/frontend/abi/GreenDayCoreAddresses.ts`:
  - Local development: Change the address for 31337 to the `GreenDayCore` address from the deployment output above
  - Testnet: Change the address for 11155111 to the testnet deployed `GreenDayCore` address

### 4) Start Frontend (Shared for local/testnet)
```
npm run dev
# or npm run dev:mock
```
**Note:**
- The frontend automatically detects the current chain at runtime:
  - chainId=31337 and local node supports `fhevm_relayer_metadata` → Uses @fhevm/mock-utils to interact with local contracts
  - Other networks (e.g., Sepolia) → Interacts with contracts through the browser-injected Relayer SDK

## Usage Guide
- Connect wallet after opening the page
- Select "Environmental Action Type" and click "Check In On-Chain"
- Historical records (encrypted handles) will appear in the list; after clicking "Decrypt Records", plaintext enums will be visible (current user only)
- Badges (BadgeNFT) will be automatically minted when "Consecutive Days" reaches 7/30/100

## Notes
- Next.js has COOP/COEP headers configured, WASM files are in public/, Relayer SDK is loaded from CDN (cdn.zama.org) in UMD format
- If you encounter errors like "kmsVerifierContractAddress is not of type string...", please verify that the local FHEVM node metadata and `precompiled` address files are complete
- For production deployment, ensure all environment variables are properly configured




