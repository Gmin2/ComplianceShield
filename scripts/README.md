# ComplianceShield CLI Scripts

TypeScript scripts for interacting with ComplianceShield contracts and the vault API from the command line. Built with ethers v6 and viem, runs on Bun.

## Setup

```
bun install
```

All scripts require a `PRIVATE_KEY` environment variable set to a funded Sepolia wallet.

## Scripts

**deposit** -- Deposits tokens from the public ERC20 into the vault for private operations. Checks the token balance, approves the vault if needed, and calls `vault.deposit(token, amount)`. Usage:

```
PRIVATE_KEY=0x... bun run deposit 10
```

The argument is the amount in ether units (default: 10).

**balances** -- Reads both the on-chain ERC20 balance and the private vault balance. The vault balance requires an EIP-712 signature to authenticate. Also checks the ComplianceGuard status (paused, blocked).

```
PRIVATE_KEY=0x... bun run balances
```

**transfer** -- Executes a compliant private transfer through the vault API. Signs an EIP-712 `Private Token Transfer` message and posts to `/private-transfer`. The vault checks compliance before executing.

```
PRIVATE_KEY=0x... bun run transfer
```

**withdraw** -- Requests a withdrawal ticket from the vault API. Signs an EIP-712 `Withdraw Tokens` message. The returned ticket can be redeemed on-chain using the `WithdrawWithTicket.s.sol` Foundry script within one hour.

```
PRIVATE_KEY=0x... bun run withdraw <amount_in_wei>
```

**populate-data** -- Seeds the RiskRegistry and ComplianceGuard contracts with sample data for development and demos. Temporarily sets the forwarder address to the deployer, records 10 risk scores, 8 sanctions checks, 6 reserve health entries, and blocks one test address. Restores the original forwarder on completion.

```
PRIVATE_KEY=0x... bun run src/populate-data.ts
```

## Configuration

Contract addresses, RPC URL, EIP-712 domain, and vault API base URL are defined in `src/common.ts`. The scripts target Sepolia via `https://ethereum-sepolia-rpc.publicnode.com`.
