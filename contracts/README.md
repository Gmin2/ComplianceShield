# ComplianceShield Contracts

Solidity smart contracts for on-chain compliance enforcement, deployed on Ethereum Sepolia.

## Contracts

**RiskRegistry** -- Receives reports from CRE workflows and stores three types of compliance data on-chain: risk scores (market drawdown, price data, risk level), sanctions checks (address screening results with proof hashes), and reserve health snapshots (reserves, liabilities, health ratio). Every record emits an OCP attestation event for cross-chain interoperability. Data is written through the `onReport` entry point, which validates the caller against a configured Chainlink Forwarder address.

**ComplianceGuard** -- Enforcement gate for the protocol. Supports three actions via CRE reports: pausing the protocol (blocks all guarded transfers), unpausing, and blocking specific addresses. Exposes `checkTransferAllowed(from, to)` as a view function that reverts if the protocol is paused or either address is blocked. The contract owner can manually unpause or unblock through `manualUnpause()` and `manualUnblock(address)`.

**SimpleToken** -- A standard ERC20 token (DEMO) used for testing deposits, transfers, and withdrawals through the vault system.

**ReceiverTemplate** -- Abstract base contract inherited by both RiskRegistry and ComplianceGuard. Implements the `IReceiver` interface for CRE workflow integration. Provides configurable permission checks: forwarder address validation (required), workflow owner verification (optional), workflow name matching (optional), and workflow ID filtering (optional). All permission fields are updatable by the contract owner.

## Deployment Scripts

- `script/Deploy.s.sol` -- Deploys RiskRegistry and ComplianceGuard with a specified forwarder address.
- `script/SetupPrivateTransfer.s.sol` -- Deploys SimpleToken and PolicyEngine (ERC1967 proxy), registers them on the Vault, and deposits 10 test tokens.
- `script/WithdrawWithTicket.s.sol` -- Redeems a withdrawal ticket obtained from the vault API. Requires `TOKEN_ADDRESS`, `WITHDRAW_AMOUNT`, and `TICKET` environment variables.

## Deployed Addresses (Sepolia)

| Contract | Address |
|---|---|
| RiskRegistry | `0x18325E75fe862D93bEC029303cCe280EbD0DDef2` |
| ComplianceGuard | `0xefC3837e4f568102AfbC053F5f71ab1BCC541d7d` |
| SimpleToken | `0x765157b939a1C417991b29003aC3ad81ae6BebB1` |
| Vault | `0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13` |
| PolicyEngine | `0x81adA64b6a6730f65264689AD18c1c4da4394754` |

## Setup

```
forge install foundry-rs/forge-std --no-commit
forge install OpenZeppelin/openzeppelin-contracts --no-commit
forge install OpenZeppelin/openzeppelin-contracts-upgradeable --no-commit
```

The `chainlink-ace` dependency (Chainlink's policy management framework) must be placed in `lib/chainlink-ace/`. This package is provided as part of the Chainlink hackathon resources.

```
forge build
forge test
```

## Deploy

```
forge script script/Deploy.s.sol \
  --rpc-url https://ethereum-sepolia-rpc.publicnode.com \
  --broadcast \
  --private-key $PRIVATE_KEY
```

## Dependencies

Managed via Foundry's `lib/` directory (gitignored). Remappings in `foundry.toml`:

```
@openzeppelin/contracts/       -> lib/openzeppelin-contracts/contracts/
@openzeppelin/contracts-upgradeable/ -> lib/openzeppelin-contracts-upgradeable/contracts/
@chainlink/policy-management/  -> lib/chainlink-ace/packages/policy-management/src/
```
