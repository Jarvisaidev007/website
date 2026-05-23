// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title PeperStaking - $PEPER Token Staking Contract
/// @author PepeRunner Team
/// @notice Stake $PEPER tokens to earn rewards at a configurable APY.
///         Rewards are paid from a pre-funded rewards pool.
///         No lock period, but a 7-day cooldown applies to unstaking.
/// @dev Rewards accrue per-second based on staked amount and APY.
contract PeperStaking is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // ──────────────────────────────────────────────
    //  Custom Errors
    // ──────────────────────────────────────────────

    error ZeroAmount();
    error ZeroAddress();
    error InsufficientStake();
    error CooldownNotMet();
    error NothingToClaim();
    error InsufficientRewardsPool();
    error InvalidAPY();
    error BelowMinimumStake();

    // ──────────────────────────────────────────────
    //  Structs
    // ──────────────────────────────────────────────

    struct StakeInfo {
        uint256 amount;           // Currently staked tokens
        uint256 rewardDebt;       // Accumulated rewards already accounted for
        uint256 pendingReward;    // Rewards pending withdrawal
        uint256 lastStakeTime;    // Last time user staked or claimed
        uint256 unstakeRequestTime; // Timestamp of unstake request (0 if none)
        uint256 unstakeAmount;    // Amount requested for unstaking
    }

    // ──────────────────────────────────────────────
    //  Constants
    // ──────────────────────────────────────────────

    /// @notice Cooldown duration before unstaked tokens can be withdrawn
    uint256 public constant COOLDOWN_PERIOD = 7 days;

    /// @notice Basis points denominator (10000 = 100%)
    uint256 public constant BPS_DENOMINATOR = 10_000;

    /// @notice Seconds in a year (365.25 days for APY calculation)
    uint256 public constant SECONDS_PER_YEAR = 365.25 days;

    // ──────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────

    /// @notice The $PEPER token
    IERC20 public immutable peperToken;

    /// @notice Current APY in basis points (25000 = 250%)
    uint256 public apyBps;

    /// @notice Minimum stake amount (in token units, 18 decimals)
    uint256 public minimumStake;

    /// @notice Total tokens currently staked across all users
    uint256 public totalStaked;

    /// @notice Total rewards distributed to date
    uint256 public totalRewardsDistributed;

    /// @notice Per-user stake information
    mapping(address => StakeInfo) public stakers;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────

    event Staked(address indexed user, uint256 amount);
    event UnstakeRequested(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    event APYUpdated(uint256 oldAPY, uint256 newAPY);
    event MinimumStakeUpdated(uint256 oldMin, uint256 newMin);
    event RewardsDeposited(address indexed depositor, uint256 amount);
    event EmergencyWithdraw(address indexed to, uint256 amount);

    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────

    /// @param _token        Address of the $PEPER token
    /// @param _apyBps       Initial APY in basis points (25000 = 250%)
    /// @param _minimumStake Minimum tokens required to stake
    constructor(
        address _token,
        uint256 _apyBps,
        uint256 _minimumStake
    ) Ownable(msg.sender) {
        if (_token == address(0)) revert ZeroAddress();
        if (_apyBps == 0) revert InvalidAPY();

        peperToken   = IERC20(_token);
        apyBps       = _apyBps;
        minimumStake = _minimumStake;
    }

    // ──────────────────────────────────────────────
    //  Staking Functions
    // ──────────────────────────────────────────────

    /// @notice Stake $PEPER tokens
    /// @param _amount Amount of tokens to stake
    function stake(uint256 _amount) external nonReentrant {
        if (_amount == 0) revert ZeroAmount();

        StakeInfo storage info = stakers[msg.sender];

        // Settle pending rewards before modifying stake
        if (info.amount > 0) {
            info.pendingReward += _calculateReward(msg.sender);
        }

        if (info.amount + _amount < minimumStake) revert BelowMinimumStake();

        info.amount += _amount;
        info.lastStakeTime = block.timestamp;
        totalStaked += _amount;

        peperToken.safeTransferFrom(msg.sender, address(this), _amount);

        emit Staked(msg.sender, _amount);
    }

    /// @notice Request to unstake tokens (starts 7-day cooldown)
    /// @param _amount Amount of tokens to unstake
    function requestUnstake(uint256 _amount) external nonReentrant {
        if (_amount == 0) revert ZeroAmount();

        StakeInfo storage info = stakers[msg.sender];
        if (_amount > info.amount) revert InsufficientStake();

        // Settle pending rewards
        info.pendingReward += _calculateReward(msg.sender);
        info.lastStakeTime = block.timestamp;

        info.unstakeRequestTime = block.timestamp;
        info.unstakeAmount = _amount;

        emit UnstakeRequested(msg.sender, _amount);
    }

    /// @notice Complete unstaking after cooldown period
    function unstake() external nonReentrant {
        StakeInfo storage info = stakers[msg.sender];
        if (info.unstakeAmount == 0) revert ZeroAmount();
        if (block.timestamp < info.unstakeRequestTime + COOLDOWN_PERIOD) {
            revert CooldownNotMet();
        }

        uint256 amount = info.unstakeAmount;

        // Settle any remaining rewards on the full staked amount
        info.pendingReward += _calculateReward(msg.sender);

        info.amount -= amount;
        info.unstakeAmount = 0;
        info.unstakeRequestTime = 0;
        info.lastStakeTime = block.timestamp;
        totalStaked -= amount;

        peperToken.safeTransfer(msg.sender, amount);

        emit Unstaked(msg.sender, amount);
    }

    /// @notice Claim accumulated staking rewards
    function claimRewards() external nonReentrant {
        StakeInfo storage info = stakers[msg.sender];

        uint256 pending = info.pendingReward + _calculateReward(msg.sender);
        if (pending == 0) revert NothingToClaim();

        info.pendingReward = 0;
        info.lastStakeTime = block.timestamp;
        totalRewardsDistributed += pending;

        // Rewards come from the contract's balance (pre-funded rewards pool)
        uint256 rewardsBalance = peperToken.balanceOf(address(this)) - totalStaked;
        if (pending > rewardsBalance) revert InsufficientRewardsPool();

        peperToken.safeTransfer(msg.sender, pending);

        emit RewardsClaimed(msg.sender, pending);
    }

    // ──────────────────────────────────────────────
    //  Internal
    // ──────────────────────────────────────────────

    /// @dev Calculate unclaimed rewards accrued since last checkpoint
    /// @param _user Staker address
    /// @return reward Reward tokens accrued
    function _calculateReward(address _user) internal view returns (uint256 reward) {
        StakeInfo storage info = stakers[_user];
        if (info.amount == 0 || info.lastStakeTime == 0) return 0;

        uint256 elapsed = block.timestamp - info.lastStakeTime;

        // reward = stakedAmount * APY * elapsed / SECONDS_PER_YEAR / BPS_DENOMINATOR
        reward = (info.amount * apyBps * elapsed) / (SECONDS_PER_YEAR * BPS_DENOMINATOR);
    }

    // ──────────────────────────────────────────────
    //  Owner: Configuration
    // ──────────────────────────────────────────────

    /// @notice Update the APY
    /// @param _apyBps New APY in basis points
    function setAPY(uint256 _apyBps) external onlyOwner {
        if (_apyBps == 0) revert InvalidAPY();
        uint256 old = apyBps;
        apyBps = _apyBps;
        emit APYUpdated(old, _apyBps);
    }

    /// @notice Update minimum stake amount
    /// @param _minimumStake New minimum in token units
    function setMinimumStake(uint256 _minimumStake) external onlyOwner {
        uint256 old = minimumStake;
        minimumStake = _minimumStake;
        emit MinimumStakeUpdated(old, _minimumStake);
    }

    /// @notice Deposit reward tokens into the pool
    /// @param _amount Amount of tokens to add to the rewards pool
    function depositRewards(uint256 _amount) external {
        if (_amount == 0) revert ZeroAmount();
        peperToken.safeTransferFrom(msg.sender, address(this), _amount);
        emit RewardsDeposited(msg.sender, _amount);
    }

    /// @notice Emergency: withdraw tokens from the contract
    /// @param _to     Destination address
    /// @param _amount Amount to withdraw
    function emergencyWithdraw(address _to, uint256 _amount) external onlyOwner {
        if (_to == address(0)) revert ZeroAddress();
        peperToken.safeTransfer(_to, _amount);
        emit EmergencyWithdraw(_to, _amount);
    }

    // ──────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────

    /// @notice Get the current APY in basis points
    function apy() external view returns (uint256) {
        return apyBps;
    }

    /// @notice Get complete stake info for a user
    /// @param _user User address
    /// @return staked              Currently staked amount
    /// @return pending             Pending rewards (unclaimed)
    /// @return unstakeRequested    Amount requested for unstaking
    /// @return cooldownEnds        Timestamp when cooldown ends (0 if no request)
    /// @return lastAction          Timestamp of last stake/claim
    function userStakeInfo(address _user) external view returns (
        uint256 staked,
        uint256 pending,
        uint256 unstakeRequested,
        uint256 cooldownEnds,
        uint256 lastAction
    ) {
        StakeInfo storage info = stakers[_user];
        uint256 rewards = info.pendingReward + _calculateReward(_user);
        uint256 cooldown = info.unstakeRequestTime > 0
            ? info.unstakeRequestTime + COOLDOWN_PERIOD
            : 0;

        return (
            info.amount,
            rewards,
            info.unstakeAmount,
            cooldown,
            info.lastStakeTime
        );
    }

    /// @notice Get pending (unclaimed) rewards for a user
    /// @param _user User address
    /// @return Pending reward amount
    function pendingRewards(address _user) external view returns (uint256) {
        StakeInfo storage info = stakers[_user];
        return info.pendingReward + _calculateReward(_user);
    }

    /// @notice Available rewards remaining in the pool
    /// @return Available reward tokens
    function availableRewards() external view returns (uint256) {
        uint256 balance = peperToken.balanceOf(address(this));
        return balance > totalStaked ? balance - totalStaked : 0;
    }

    /// @notice Alias for `userStakeInfo` matching the spec
    function getStakeInfo(address _user) external view returns (
        uint256 staked,
        uint256 pending,
        uint256 unstakeRequested,
        uint256 cooldownEnds,
        uint256 lastAction
    ) {
        StakeInfo storage info = stakers[_user];
        uint256 rewards = info.pendingReward + _calculateReward(_user);
        uint256 cooldown = info.unstakeRequestTime > 0
            ? info.unstakeRequestTime + COOLDOWN_PERIOD
            : 0;

        return (
            info.amount,
            rewards,
            info.unstakeAmount,
            cooldown,
            info.lastStakeTime
        );
    }
}
