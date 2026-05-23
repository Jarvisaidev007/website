// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title PeperToken - The $PEPER ERC-20 Token
/// @author PepeRunner Team
/// @notice Fixed-supply token with no mint, burn, pause, or blacklist functions.
///         All tokens are minted once in the constructor and distributed per tokenomics.
/// @dev Inherits OpenZeppelin ERC20. No owner privileges after deployment.
contract PeperToken is ERC20 {
    // ──────────────────────────────────────────────
    //  Constants
    // ──────────────────────────────────────────────

    /// @notice Total supply: 10 billion tokens with 18 decimals
    uint256 public constant TOTAL_SUPPLY = 10_000_000_000 * 1e18;

    /// @notice Allocation percentages (basis points, 10000 = 100%)
    uint256 public constant PRESALE_BPS    = 4000; // 40%
    uint256 public constant ECOSYSTEM_BPS  = 2000; // 20%
    uint256 public constant LIQUIDITY_BPS  = 1500; // 15%
    uint256 public constant MARKETING_BPS  = 1000; // 10%
    uint256 public constant TEAM_BPS       = 1000; // 10%
    uint256 public constant COMMUNITY_BPS  =  500; //  5%

    // ──────────────────────────────────────────────
    //  Immutable allocation addresses
    // ──────────────────────────────────────────────

    address public immutable ecosystemWallet;
    address public immutable liquidityWallet;
    address public immutable marketingWallet;
    address public immutable teamWallet;
    address public immutable communityWallet;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────

    /// @notice Emitted once during construction with final allocation amounts.
    event TokensAllocated(
        address indexed presaleHolder,
        uint256 presaleAmount,
        address indexed ecosystemWallet,
        uint256 ecosystemAmount,
        address liquidityWallet,
        uint256 liquidityAmount,
        address marketingWallet,
        uint256 marketingAmount,
        address teamWallet,
        uint256 teamAmount,
        address communityWallet,
        uint256 communityAmount
    );

    // ──────────────────────────────────────────────
    //  Custom Errors
    // ──────────────────────────────────────────────

    error ZeroAddress(string wallet);

    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────

    /// @notice Deploys the token and distributes the entire supply.
    /// @dev The presale allocation (40%) remains with `msg.sender` for later
    ///      transfer to the presale contract.
    /// @param _ecosystem  Address receiving the ecosystem allocation (20%)
    /// @param _liquidity  Address receiving the liquidity allocation (15%)
    /// @param _marketing  Address receiving the marketing allocation (10%)
    /// @param _team       Address receiving the team allocation (10%)
    /// @param _community  Address receiving the community allocation (5%)
    constructor(
        address _ecosystem,
        address _liquidity,
        address _marketing,
        address _team,
        address _community
    ) ERC20("PepeRunner", "PEPER") {
        if (_ecosystem == address(0))  revert ZeroAddress("ecosystem");
        if (_liquidity == address(0))  revert ZeroAddress("liquidity");
        if (_marketing == address(0))  revert ZeroAddress("marketing");
        if (_team == address(0))       revert ZeroAddress("team");
        if (_community == address(0))  revert ZeroAddress("community");

        ecosystemWallet = _ecosystem;
        liquidityWallet = _liquidity;
        marketingWallet = _marketing;
        teamWallet      = _team;
        communityWallet = _community;

        uint256 presaleAmount    = (TOTAL_SUPPLY * PRESALE_BPS)   / 10_000;
        uint256 ecosystemAmount  = (TOTAL_SUPPLY * ECOSYSTEM_BPS) / 10_000;
        uint256 liquidityAmount  = (TOTAL_SUPPLY * LIQUIDITY_BPS) / 10_000;
        uint256 marketingAmount  = (TOTAL_SUPPLY * MARKETING_BPS) / 10_000;
        uint256 teamAmount       = (TOTAL_SUPPLY * TEAM_BPS)      / 10_000;
        uint256 communityAmount  = (TOTAL_SUPPLY * COMMUNITY_BPS) / 10_000;

        // Mint each allocation directly to its destination
        _mint(msg.sender,  presaleAmount);
        _mint(_ecosystem,  ecosystemAmount);
        _mint(_liquidity,  liquidityAmount);
        _mint(_marketing,  marketingAmount);
        _mint(_team,       teamAmount);
        _mint(_community,  communityAmount);

        emit TokensAllocated(
            msg.sender,  presaleAmount,
            _ecosystem,  ecosystemAmount,
            _liquidity,  liquidityAmount,
            _marketing,  marketingAmount,
            _team,       teamAmount,
            _community,  communityAmount
        );
    }
}
