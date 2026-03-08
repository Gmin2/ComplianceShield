# CRE Workflows

Chainlink Runtime Environment workflows that power ComplianceShield's off-chain compliance engine. Three workflows monitor market conditions, screen addresses, and verify reserve backing -- writing all results on-chain to RiskRegistry and ComplianceGuard.

## Workflows

**Risk Sentinel** -- Cron-triggered (every 5 minutes). Fetches ETH/USD and BTC/USD prices from Chainlink Data Feed contracts, computes drawdown against baseline values, classifies risk as SAFE, ELEVATED, or CRITICAL. Writes a risk score report to RiskRegistry. If CRITICAL, sends a pause command to ComplianceGuard, halting all guarded transfers.

**Sanctions Guard** -- HTTP-triggered (on demand). Receives an address to screen, calls a sanctions API via Confidential HTTP to check against OFAC-SDN, EU Sanctions, and other lists. Writes a sanctions attestation to RiskRegistry. If the address is sanctioned, sends a block command to ComplianceGuard, permanently preventing that address from participating in transfers.

**Reserve Watchdog** -- Cron-triggered (every 10 minutes). Calls a bank/reserve API via Confidential HTTP to fetch current reserve figures, compares against configured total liabilities, and computes a health ratio in basis points. Writes a reserve health report to RiskRegistry. If undercollateralized (ratio below 10000 bps), sends a pause command to ComplianceGuard.

## Confidential Compute

Sanctions Guard and Reserve Watchdog use `ConfidentialHTTPClient` from the CRE SDK. API keys are stored as DON vault secrets and injected inside the TEE at runtime. Node operators execute the workflows but cannot read the credentials, observe API responses, or identify the external service providers. Risk Sentinel does not require confidential compute as it reads from public Chainlink Data Feed contracts.

## Configuration

### project.yaml

Defines deployment targets with chain RPC endpoints:

- `staging-settings` -- Sepolia testnet via public RPC.
- `production-settings` -- Sepolia with the same RPC (adjust for mainnet deployment).

Each target specifies `chainSelectorName`, `rpcUrl`, and `startBlockNumber`.

### secrets.yaml

Maps DON vault secret references to environment variables:

- `sanctionsApiKey` -- Read from `$SANCTIONS_API_KEY`. Used by Sanctions Guard.
- `reserveApiKey` -- Read from `$RESERVE_API_KEY`. Used by Reserve Watchdog.

### Workflow Configs

Each workflow has `config.staging.json` and `config.production.json` under its directory. These specify contract addresses, chain selectors, API URLs, trigger schedules, and workflow-specific parameters (thresholds, baseline prices, liabilities).

## Environment Setup

Copy the example environment file and fill in your values:

```
cp .env.example .env
```

Required variables:

- `CRE_ETH_PRIVATE_KEY` -- Private key for the workflow owner account. Must match the `owner` address in workflow configs.
- `SANCTIONS_API_KEY` -- API key for the sanctions screening provider.
- `RESERVE_API_KEY` -- API key for the bank/reserve API.

## Setup

```
bun install
```

Each workflow directory has its own `package.json` and dependencies. Run `bun install` from the individual workflow directory or from the CRE root.

## Simulate

Run workflows locally against staging configuration:

```
cre workflow simulate cre/risk-sentinel --target=staging-settings
cre workflow simulate cre/sanctions-guard --target=staging-settings
cre workflow simulate cre/reserve-watchdog --target=staging-settings
```

## Deploy

Deploy workflows to the Chainlink DON:

```
cre workflow deploy cre/risk-sentinel --target=production-settings
cre workflow deploy cre/sanctions-guard --target=production-settings
cre workflow deploy cre/reserve-watchdog --target=production-settings
```

## On-Chain Integration

All three workflows write to the same pair of contracts:

- **RiskRegistry** (`0x18325E75fe862D93bEC029303cCe280EbD0DDef2`) -- Stores risk scores, sanctions checks, and reserve health records. Each write emits an OCP attestation event.
- **ComplianceGuard** (`0xefC3837e4f568102AfbC053F5f71ab1BCC541d7d`) -- Enforcement gate. Receives pause and block commands from workflows. Exposes `checkTransferAllowed` for downstream transfer validation.

Both contracts inherit from ReceiverTemplate, which validates that the caller is the authorized Chainlink Forwarder address before accepting any report.
