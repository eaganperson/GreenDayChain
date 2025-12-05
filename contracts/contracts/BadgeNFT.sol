// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title BadgeNFT - Simple ERC721 for GreenDayChain milestones
contract BadgeNFT is ERC721, Ownable {
    uint256 private _tokenId;
    address public core;

    // tier thresholds
    uint32 public constant TIER1 = 1;
    uint32 public constant TIER2 = 30;
    uint32 public constant TIER3 = 100;

    // user => tier => minted
    mapping(address => mapping(uint8 => bool)) public mintedTier;

    event CoreUpdated(address indexed core);

    constructor() ERC721("GreenDay Badge", "GDB") Ownable(msg.sender) {}

    modifier onlyCore() {
        require(msg.sender == core, "Only core");
        _;
    }

    function setCore(address c) external onlyOwner {
        require(c != address(0), "Zero core");
        core = c;
        emit CoreUpdated(c);
    }

    function mintIfNeeded(address to, uint32 combo) external onlyCore {
        uint8 tier = 0;
        if (combo >= TIER3) {
            tier = 3;
        } else if (combo >= TIER2) {
            tier = 2;
        } else if (combo >= TIER1) {
            tier = 1;
        }
        if (tier == 0) return;
        if (mintedTier[to][tier]) return;
        mintedTier[to][tier] = true;
        _mint(to, ++_tokenId);
    }

    /// @notice Mint a specific tier to `to`. Core must enforce eligibility checks.
    function mintByCore(address to, uint8 tier) external onlyCore {
        require(tier == 1 || tier == 2 || tier == 3, "Invalid tier");
        require(!mintedTier[to][tier], "Already minted");
        mintedTier[to][tier] = true;
        _mint(to, ++_tokenId);
    }
}


