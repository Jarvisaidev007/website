# PepeRunner Smart Contracts

## Overview

| Contract | Purpose |
|----------|---------|
| `token/PeperToken.sol` | ERC-20 token with fixed 10B supply, no mint/burn/pause |
| `presale/PeperPresale.sol` | 3-stage presale with ETH + stablecoin support, referrals, vesting claims |
| `staking/PeperStaking.sol` | Stake $PEPER for rewards at configurable APY with 7-day unstake cooldown |

## Prerequisites

- Node.js 18+
- [Hardhat](https://hardhat.org/) or [Foundry](https://book.getfoundry.sh/)
- OpenZeppelin Contracts v5.x

```bash
# Hardhat setup
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts

# Foundry setup
forge init
forge install OpenZeppelin/openzeppelin-contracts
```

## Deployment Order

Contracts **must** be deployed in this order due to address dependencies:

### 1. Deploy PeperToken

```
constructor(ecosystemAddr, liquidityAddr, marketingAddr, teamAddr, communityAddr)
```

The deployer receives the 40% presale allocation (4B PEPER).

### 2. Deploy PeperPresale

```
constructor(
  tokenAddress,
  treasuryAddress,      // Gnosis Safe
  ethPriceUSD,          // e.g. 3500e18 for $3,500
  [stage1Price, stage2Price, stage3Price],  // e.g. [0.001e18, 0.0015e18, 0.002e18]
  [stage1Cap, stage2Cap, stage3Cap]         // in tokens (18 decimals)
)
```

### 3. Deploy PeperStaking

```
constructor(
  tokenAddress,
  25000,                // 250% APY in basis points
  1000e18               // Minimum stake: 1000 PEPER
)
```

## Post-Deployment Steps

### Transfer presale tokens to the presale contract

```solidity
// From deployer wallet
peperToken.transfer(presaleContractAddress, 4_000_000_000e18);
```

### Transfer ecosystem tokens to the staking contract as rewards

```solidity
// From ecosystem wallet
peperToken.approve(stakingContractAddress, 2_000_000_000e18);
stakingContract.depositRewards(2_000_000_000e18);
```

### Configure presale payment tokens

```solidity
presale.setPaymentToken(USDT_ADDRESS, true, 6);
presale.setPaymentToken(USDC_ADDRESS, true, 6);
```

### Verify contracts on Etherscan/BscScan

```bash
# Hardhat
npx hardhat verify --network mainnet <TOKEN_ADDRESS> \
  <ecosystemAddr> <liquidityAddr> <marketingAddr> <teamAddr> <communityAddr>

npx hardhat verify --network mainnet <PRESALE_ADDRESS> \
  <tokenAddr> <treasuryAddr> <ethPriceUSD> \
  "[stage1Price,stage2Price,stage3Price]" \
  "[stage1Cap,stage2Cap,stage3Cap]"

npx hardhat verify --network mainnet <STAKING_ADDRESS> \
  <tokenAddr> 25000 "1000000000000000000000"
```

## Testnet Deployment (Hardhat)

```bash
# Compile
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Deploy to BSC Testnet
npx hardhat run scripts/deploy.js --network bscTestnet
```

## Testnet Deployment (Foundry)

```bash
# Compile
forge build

# Deploy to Sepolia
forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC --broadcast --verify

# Deploy to BSC Testnet
forge script script/Deploy.s.sol --rpc-url $BSC_TESTNET_RPC --broadcast --verify
```

## Security Considerations

1. **ReentrancyGuard** is applied to all state-changing external functions in Presale and Staking.
2. **SafeERC20** is used for all token transfers (handles non-standard USDT `transfer` return values).
3. **Pull pattern** for token claims: users initiate claims rather than tokens being pushed.
4. **No mint function**: total supply is fixed at deployment. No inflation risk.
5. **No blacklist/pause on token**: the token itself has no admin controls post-deployment.
6. **ETH price is manually set**: consider integrating Chainlink price feeds for production. The manual `setETHPrice` is a centralization vector.
7. **Treasury is a Gnosis Safe**: multisig reduces single-point-of-failure risk.
8. **Cooldown period** on unstaking prevents flash-loan reward exploits.
9. **Stage caps** prevent overselling and provide price-discovery progression.
10. **Max purchase limit** ($50K) per address mitigates whale dominance.

## Recommended Audits

Before mainnet deployment:
- Run Slither static analysis: `slither .`
- Run Mythril: `myth analyze contracts/token/PeperToken.sol`
- Engage a professional audit firm (CertiK, OpenZeppelin, Trail of Bits)
- Run comprehensive unit and integration tests with 100% branch coverage
