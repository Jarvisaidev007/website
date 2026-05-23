// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title PeperPresale - $PEPER Token Presale Contract
/// @author PepeRunner Team
/// @notice Three-stage presale accepting ETH and stablecoins with referral tracking.
///         Tokens are NOT transferred during purchase; buyers claim after TGE.
/// @dev Uses pull-pattern for token claims. All purchase funds route to a treasury address.
contract PeperPresale is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // ──────────────────────────────────────────────
    //  Custom Errors
    // ──────────────────────────────────────────────

    error PresalePaused();
    error ClaimingNotEnabled();
    error InvalidStage();
    error StageCapExceeded();
    error BelowMinimumPurchase();
    error AboveMaximumPurchase();
    error TokenNotAccepted();
    error ZeroAddress();
    error ZeroAmount();
    error NothingToClaim();
    error InsufficientContractBalance();
    error SelfReferral();
    error ETHTransferFailed();
    error InvalidPrice();
    error InvalidCap();

    // ──────────────────────────────────────────────
    //  Structs
    // ──────────────────────────────────────────────

    struct Stage {
        uint256 price;       // Price per token in USD (18 decimals, e.g. 0.001e18 = $0.001)
        uint256 cap;         // Maximum tokens sellable in this stage
        uint256 sold;        // Tokens sold so far in this stage
    }

    struct UserInfo {
        uint256 totalTokens; // Total tokens purchased (not yet claimed)
        uint256 claimed;     // Tokens already claimed
        uint256 totalSpentUSD; // Total USD equivalent spent (18 decimals)
    }

    // ──────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────

    IERC20 public immutable peperToken;

    /// @notice Treasury address (Gnosis Safe) receiving all purchase funds
    address public treasury;

    /// @notice ETH/USD price feed — set by owner (18 decimals, e.g. 3500e18 = $3,500)
    uint256 public ethPriceUSD;

    /// @notice Presale stages (0, 1, 2)
    Stage[3] public stages;

    /// @notice Current active stage index
    uint8 public currentStage;

    /// @notice Whether purchases are paused
    bool public paused;

    /// @notice Whether claiming is enabled (owner sets after TGE)
    bool public claimingEnabled;

    /// @notice Accepted ERC-20 payment tokens (USDT, USDC, etc.)
    mapping(address => bool) public acceptedTokens;

    /// @notice Decimals for each accepted token (USDT/USDC = 6)
    mapping(address => uint8) public tokenDecimals;

    /// @notice Per-user purchase info
    mapping(address => UserInfo) public users;

    /// @notice Referral earnings in tokens (claimable)
    mapping(address => uint256) public referralTokens;

    /// @notice Referral tokens already claimed
    mapping(address => uint256) public referralClaimed;

    /// @notice Total USD raised across all stages (18 decimals)
    uint256 public totalRaisedUSD;

    /// @notice Minimum purchase in USD (18 decimals) — $10
    uint256 public constant MIN_PURCHASE_USD = 10e18;

    /// @notice Maximum purchase in USD (18 decimals) — $50,000
    uint256 public constant MAX_PURCHASE_USD = 50_000e18;

    /// @notice Referral commission rate (basis points, 1000 = 10%)
    uint256 public constant REFERRAL_BPS = 1000;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────

    /// @notice Emitted on every token purchase
    event TokensPurchased(
        address indexed buyer,
        uint8 indexed stage,
        uint256 tokenAmount,
        uint256 usdAmount,
        address paymentToken, // address(0) for ETH
        address indexed referrer
    );

    /// @notice Emitted when a referral commission is recorded
    event ReferralRecorded(
        address indexed referrer,
        address indexed buyer,
        uint256 tokenAmount
    );

    /// @notice Emitted when the presale advances to the next stage
    event StageAdvanced(uint8 indexed newStage);

    /// @notice Emitted when a user claims purchased tokens
    event TokensClaimed(address indexed user, uint256 amount);

    /// @notice Emitted when a referrer claims commission tokens
    event ReferralClaimed(address indexed referrer, uint256 amount);

    /// @notice Emitted when claiming is toggled
    event ClaimingToggled(bool enabled);

    /// @notice Emitted when pause state changes
    event PauseToggled(bool paused);

    /// @notice Emitted when treasury address is updated
    event TreasuryUpdated(address indexed newTreasury);

    /// @notice Emitted when ETH price is updated
    event ETHPriceUpdated(uint256 newPrice);

    /// @notice Emitted when a payment token is added or removed
    event PaymentTokenUpdated(address indexed token, bool accepted, uint8 decimals);

    /// @notice Emitted when stage config is updated
    event StageUpdated(uint8 indexed stage, uint256 price, uint256 cap);

    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────

    /// @param _token       Address of the $PEPER token
    /// @param _treasury    Treasury address (Gnosis Safe)
    /// @param _ethPrice    Initial ETH/USD price (18 decimals)
    /// @param _stagePrices Array of 3 token prices in USD (18 decimals)
    /// @param _stageCaps   Array of 3 stage caps in tokens (18 decimals)
    constructor(
        address _token,
        address _treasury,
        uint256 _ethPrice,
        uint256[3] memory _stagePrices,
        uint256[3] memory _stageCaps
    ) Ownable(msg.sender) {
        if (_token == address(0))    revert ZeroAddress();
        if (_treasury == address(0)) revert ZeroAddress();
        if (_ethPrice == 0)          revert InvalidPrice();

        peperToken  = IERC20(_token);
        treasury    = _treasury;
        ethPriceUSD = _ethPrice;

        for (uint8 i = 0; i < 3; i++) {
            if (_stagePrices[i] == 0) revert InvalidPrice();
            if (_stageCaps[i] == 0)   revert InvalidCap();
            stages[i] = Stage({
                price: _stagePrices[i],
                cap:   _stageCaps[i],
                sold:  0
            });
        }
    }

    // ──────────────────────────────────────────────
    //  Purchase Functions
    // ──────────────────────────────────────────────

    /// @notice Buy presale tokens with ETH
    /// @param _referrer Optional referrer address (address(0) for none)
    function buyWithETH(address _referrer) external payable nonReentrant {
        if (paused) revert PresalePaused();
        if (msg.value == 0) revert ZeroAmount();

        uint256 usdAmount = (msg.value * ethPriceUSD) / 1e18;
        uint256 tokenAmount = _processPurchase(msg.sender, usdAmount, _referrer);

        // Forward ETH to treasury
        (bool sent, ) = treasury.call{value: msg.value}("");
        if (!sent) revert ETHTransferFailed();

        emit TokensPurchased(msg.sender, currentStage, tokenAmount, usdAmount, address(0), _referrer);
    }

    /// @notice Buy presale tokens with an accepted ERC-20 stablecoin
    /// @param _paymentToken Address of the stablecoin (must be accepted)
    /// @param _amount       Amount of stablecoin to spend (in token's native decimals)
    /// @param _referrer     Optional referrer address (address(0) for none)
    function buyWithToken(
        address _paymentToken,
        uint256 _amount,
        address _referrer
    ) external nonReentrant {
        if (paused) revert PresalePaused();
        if (_amount == 0) revert ZeroAmount();
        if (!acceptedTokens[_paymentToken]) revert TokenNotAccepted();

        // Normalize to 18 decimals for USD calculation
        uint8 dec = tokenDecimals[_paymentToken];
        uint256 usdAmount = dec < 18
            ? _amount * (10 ** (18 - dec))
            : _amount / (10 ** (dec - 18));

        uint256 tokenAmount = _processPurchase(msg.sender, usdAmount, _referrer);

        // Transfer stablecoin to treasury
        IERC20(_paymentToken).safeTransferFrom(msg.sender, treasury, _amount);

        emit TokensPurchased(msg.sender, currentStage, tokenAmount, usdAmount, _paymentToken, _referrer);
    }

    // ──────────────────────────────────────────────
    //  Claim Functions
    // ──────────────────────────────────────────────

    /// @notice Claim purchased tokens after TGE
    function claimTokens() external nonReentrant {
        if (!claimingEnabled) revert ClaimingNotEnabled();

        UserInfo storage user = users[msg.sender];
        uint256 claimable = user.totalTokens - user.claimed;
        if (claimable == 0) revert NothingToClaim();

        user.claimed += claimable;

        if (peperToken.balanceOf(address(this)) < claimable) {
            revert InsufficientContractBalance();
        }

        IERC20(address(peperToken)).safeTransfer(msg.sender, claimable);

        emit TokensClaimed(msg.sender, claimable);
    }

    /// @notice Claim referral commission tokens after TGE
    function claimReferral() external nonReentrant {
        if (!claimingEnabled) revert ClaimingNotEnabled();

        uint256 claimable = referralTokens[msg.sender] - referralClaimed[msg.sender];
        if (claimable == 0) revert NothingToClaim();

        referralClaimed[msg.sender] += claimable;

        if (peperToken.balanceOf(address(this)) < claimable) {
            revert InsufficientContractBalance();
        }

        IERC20(address(peperToken)).safeTransfer(msg.sender, claimable);

        emit ReferralClaimed(msg.sender, claimable);
    }

    // ──────────────────────────────────────────────
    //  Internal Logic
    // ──────────────────────────────────────────────

    /// @dev Core purchase logic — validates limits, records allocation, handles referral and stage advancement.
    function _processPurchase(
        address _buyer,
        uint256 _usdAmount,
        address _referrer
    ) internal returns (uint256 tokenAmount) {
        if (_usdAmount < MIN_PURCHASE_USD) revert BelowMinimumPurchase();

        UserInfo storage user = users[_buyer];
        if (user.totalSpentUSD + _usdAmount > MAX_PURCHASE_USD) revert AboveMaximumPurchase();

        Stage storage stage = stages[currentStage];

        // Calculate token amount: usdAmount / pricePerToken (both 18 decimals)
        tokenAmount = (_usdAmount * 1e18) / stage.price;

        if (stage.sold + tokenAmount > stage.cap) {
            // Fill remaining in current stage, overflow into next stage(s).
            // _purchaseAcrossStages handles stage advancement internally.
            tokenAmount = _purchaseAcrossStages(_usdAmount);
        } else {
            stage.sold += tokenAmount;
            // Auto-advance if this purchase filled the current stage
            if (stage.sold >= stage.cap && currentStage < 2) {
                currentStage++;
                emit StageAdvanced(currentStage);
            }
        }

        user.totalTokens += tokenAmount;
        user.totalSpentUSD += _usdAmount;
        totalRaisedUSD += _usdAmount;

        // Referral commission
        if (_referrer != address(0) && _referrer != _buyer) {
            uint256 commission = (tokenAmount * REFERRAL_BPS) / 10_000;
            referralTokens[_referrer] += commission;
            emit ReferralRecorded(_referrer, _buyer, commission);
        } else if (_referrer == _buyer) {
            revert SelfReferral();
        }
    }

    /// @dev Handles purchases that span across stage boundaries.
    function _purchaseAcrossStages(uint256 _totalUSD) internal returns (uint256 totalTokens) {
        uint256 remainingUSD = _totalUSD;

        while (remainingUSD > 0 && currentStage < 3) {
            Stage storage stage = stages[currentStage];
            uint256 remainingCap = stage.cap - stage.sold;

            if (remainingCap == 0) {
                if (currentStage < 2) {
                    currentStage++;
                    emit StageAdvanced(currentStage);
                    continue;
                } else {
                    revert StageCapExceeded();
                }
            }

            uint256 tokensAtPrice = (remainingUSD * 1e18) / stage.price;

            if (tokensAtPrice <= remainingCap) {
                stage.sold += tokensAtPrice;
                totalTokens += tokensAtPrice;
                remainingUSD = 0;
            } else {
                // Fill this stage, move USD remainder to next
                uint256 usdForThisStage = (remainingCap * stage.price) / 1e18;
                stage.sold += remainingCap;
                totalTokens += remainingCap;
                remainingUSD -= usdForThisStage;

                if (currentStage < 2) {
                    currentStage++;
                    emit StageAdvanced(currentStage);
                } else {
                    revert StageCapExceeded();
                }
            }
        }

        if (remainingUSD > 0) revert StageCapExceeded();
    }

    // ──────────────────────────────────────────────
    //  Owner: Configuration
    // ──────────────────────────────────────────────

    /// @notice Update ETH/USD price used for ETH purchases
    /// @param _price New ETH price in USD (18 decimals)
    function setETHPrice(uint256 _price) external onlyOwner {
        if (_price == 0) revert InvalidPrice();
        ethPriceUSD = _price;
        emit ETHPriceUpdated(_price);
    }

    /// @notice Add or remove an accepted ERC-20 payment token
    /// @param _token   Token address
    /// @param _accepted Whether to accept
    /// @param _decimals Token's decimal count
    function setPaymentToken(address _token, bool _accepted, uint8 _decimals) external onlyOwner {
        if (_token == address(0)) revert ZeroAddress();
        acceptedTokens[_token] = _accepted;
        tokenDecimals[_token]  = _decimals;
        emit PaymentTokenUpdated(_token, _accepted, _decimals);
    }

    /// @notice Update treasury address
    /// @param _treasury New treasury address
    function setTreasury(address _treasury) external onlyOwner {
        if (_treasury == address(0)) revert ZeroAddress();
        treasury = _treasury;
        emit TreasuryUpdated(_treasury);
    }

    /// @notice Update a presale stage's price and cap
    /// @param _stage Stage index (0, 1, 2)
    /// @param _price New price per token in USD (18 decimals)
    /// @param _cap   New token cap for the stage
    function setStage(uint8 _stage, uint256 _price, uint256 _cap) external onlyOwner {
        if (_stage > 2)    revert InvalidStage();
        if (_price == 0)   revert InvalidPrice();
        if (_cap == 0)     revert InvalidCap();
        stages[_stage].price = _price;
        stages[_stage].cap   = _cap;
        emit StageUpdated(_stage, _price, _cap);
    }

    /// @notice Pause or unpause purchases (claims remain available)
    /// @param _paused New pause state
    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
        emit PauseToggled(_paused);
    }

    /// @notice Enable or disable token claiming
    /// @param _enabled New claiming state
    function setClaimingEnabled(bool _enabled) external onlyOwner {
        claimingEnabled = _enabled;
        emit ClaimingToggled(_enabled);
    }

    /// @notice Manually advance to the next stage
    function advanceStage() external onlyOwner {
        if (currentStage >= 2) revert InvalidStage();
        currentStage++;
        emit StageAdvanced(currentStage);
    }

    // ──────────────────────────────────────────────
    //  Owner: Emergency
    // ──────────────────────────────────────────────

    /// @notice Withdraw unsold tokens (only after presale concludes)
    /// @param _to Destination address
    /// @param _amount Token amount to withdraw
    function withdrawUnsoldTokens(address _to, uint256 _amount) external onlyOwner {
        if (_to == address(0)) revert ZeroAddress();
        IERC20(address(peperToken)).safeTransfer(_to, _amount);
    }

    /// @notice Emergency withdraw any ERC-20 sent to this contract by mistake
    /// @param _token Token address
    /// @param _to    Destination address
    /// @param _amount Amount to withdraw
    function emergencyWithdrawToken(address _token, address _to, uint256 _amount) external onlyOwner {
        if (_to == address(0)) revert ZeroAddress();
        IERC20(_token).safeTransfer(_to, _amount);
    }

    // ──────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────

    /// @notice Total USD raised across all stages
    function totalRaised() external view returns (uint256) {
        return totalRaisedUSD;
    }

    /// @notice Current stage info
    /// @return stage  Stage index
    /// @return price  Token price in USD (18 decimals)
    /// @return cap    Total tokens available in stage
    /// @return sold   Tokens sold in stage
    function currentStageInfo() external view returns (
        uint8 stage,
        uint256 price,
        uint256 cap,
        uint256 sold
    ) {
        Stage storage s = stages[currentStage];
        return (currentStage, s.price, s.cap, s.sold);
    }

    /// @notice User purchase details
    /// @param _user User address
    /// @return totalTokens  Total tokens purchased
    /// @return claimed      Tokens already claimed
    /// @return claimable    Tokens available to claim now
    /// @return totalSpentUSD Total USD spent
    function userPurchases(address _user) external view returns (
        uint256 totalTokens,
        uint256 claimed,
        uint256 claimable,
        uint256 totalSpentUSD
    ) {
        UserInfo storage u = users[_user];
        return (
            u.totalTokens,
            u.claimed,
            u.totalTokens - u.claimed,
            u.totalSpentUSD
        );
    }

    /// @notice Referral earnings for an address
    /// @param _referrer Referrer address
    /// @return earned  Total referral tokens earned
    /// @return claimed Referral tokens already claimed
    /// @return pending Referral tokens available to claim
    function referralEarnings(address _referrer) external view returns (
        uint256 earned,
        uint256 claimed,
        uint256 pending
    ) {
        return (
            referralTokens[_referrer],
            referralClaimed[_referrer],
            referralTokens[_referrer] - referralClaimed[_referrer]
        );
    }
}
