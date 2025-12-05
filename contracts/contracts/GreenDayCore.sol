// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

interface IBadgeNFT {
    function TIER1() external view returns (uint32);
    function TIER2() external view returns (uint32);
    function TIER3() external view returns (uint32);
    function mintedTier(address, uint8) external view returns (bool);
    function mintByCore(address to, uint8 tier) external;
}

/// @title GreenDayCore - Encrypted daily green action check-in using FHEVM
/// @notice Stores encrypted action type per day, tracks combo days, triggers badge minting.
contract GreenDayCore is ZamaEthereumConfig {
    struct RecordMeta {
        uint64 timestamp; // unix seconds
        euint8 encryptedAction; // encrypted action enum (1..N)
    }

    event CheckInRecorded(address indexed user, uint64 indexed dayKey, uint64 timestamp);

    mapping(address => uint64) public lastDayKey;
    mapping(address => uint32) public comboDays;
    mapping(address => mapping(uint64 => bool)) public checked;
    mapping(address => mapping(uint64 => RecordMeta)) private _records;

    IBadgeNFT public immutable badge;

    constructor(address badgeNFT) {
        require(badgeNFT != address(0), "BadgeNFT zero addr");
        badge = IBadgeNFT(badgeNFT);
    }

    function _dayKey(uint256 ts) internal pure returns (uint64) {
        return uint64(ts / 1 days);
    }

    function todayDayKey() external view returns (uint64) {
        return _dayKey(block.timestamp);
    }

    function hasCheckedIn(address user, uint64 dayKey) external view returns (bool) {
        return checked[user][dayKey];
    }

    /// @notice Get encrypted record for a specific day
    function getRecord(address user, uint64 dayKey)
        external
        view
        returns (uint64 timestamp, euint8 encryptedAction)
    {
        RecordMeta storage r = _records[user][dayKey];
        require(r.timestamp != 0, "Record not found");
        return (r.timestamp, r.encryptedAction);
    }

    /// @notice Check-in once per UTC-day with encrypted action type
    /// @param actionExt encrypted action enum (1..N) created offchain with FHEVM SDK
    /// @param inputProof FHE input proof
    function checkIn(externalEuint8 actionExt, bytes calldata inputProof) external {
        uint64 today = _dayKey(block.timestamp);
        require(!checked[msg.sender][today], "Already checked today");

        // Convert to internal encrypted value
        euint8 actionEnc = FHE.fromExternal(actionExt, inputProof);

        // Persist
        _records[msg.sender][today] = RecordMeta({
            timestamp: uint64(block.timestamp),
            encryptedAction: actionEnc
        });
        checked[msg.sender][today] = true;

        // ACL: allow contract (if future homomorphic ops are needed) and the user to decrypt
        FHE.allowThis(actionEnc);
        FHE.allow(actionEnc, msg.sender);

        // Combo computation
        uint64 last = lastDayKey[msg.sender];
        uint32 combo = comboDays[msg.sender];
        if (last == 0) {
            combo = 1;
        } else if (today == last + 1) {
            unchecked { combo += 1; }
        } else if (today == last) {
            revert("Already checked today (state)");
        } else {
            combo = 1;
        }
        comboDays[msg.sender] = combo;
        lastDayKey[msg.sender] = today;

        emit CheckInRecorded(msg.sender, today, uint64(block.timestamp));
    }

    /// @notice Manually claim a badge tier when eligible (based on comboDays).
    function claimBadge(uint8 tier) external {
        require(tier == 1 || tier == 2 || tier == 3, "Invalid tier");
        require(!badge.mintedTier(msg.sender, tier), "Already claimed");

        uint32 combo = comboDays[msg.sender];
        uint32 threshold = tier == 1
            ? badge.TIER1()
            : (tier == 2 ? badge.TIER2() : badge.TIER3());
        require(combo >= threshold, "Not eligible");

        badge.mintByCore(msg.sender, tier);
    }
}


