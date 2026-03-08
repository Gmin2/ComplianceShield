# Reserve Watchdog

CRE workflow that monitors token reserve backing via Confidential HTTP calls to bank APIs.

## How It Works

Triggered on a cron schedule (default: every 10 minutes). Each execution:

1. Calls the bank/reserve API via Confidential HTTP to fetch current reserve figures. The API credentials are stored as DON vault secrets and injected inside the TEE at runtime -- bank credentials are never exposed to node operators.
2. Reads the total liabilities value from the workflow configuration (representing on-chain token supply or outstanding obligations).
3. Computes the health ratio in basis points: `(totalReserves * 10000) / totalLiabilities`. A ratio of 10000 bps equals exactly 100% collateralization.
4. Encodes a reserve health report (timestamp, total reserves, total liabilities, health ratio bps, undercollateralized flag) and writes it to the RiskRegistry contract via `onReport`.
5. If the health ratio falls below 100% (undercollateralized), sends a pause report to ComplianceGuard with a descriptive reason string. This halts all guarded transfers until the reserve situation is resolved and the owner manually unpauses.

## Confidential Compute

The bank API call uses `ConfidentialHTTPClient` from the CRE SDK. The API key is referenced as `{{.reserveApiKey}}` in the request headers. This protects:

- Bank API credentials from node operator exposure.
- Reserve figures from being observable during workflow execution.
- The identity of the banking partner from on-chain observers.

## Configuration

Defined in `config.staging.json` and `config.production.json`:

- `schedule` -- Cron expression for trigger frequency.
- `evms[0].chainSelectorName` -- Target chain.
- `evms[0].riskRegistryAddress` -- Address of the RiskRegistry contract.
- `evms[0].complianceGuardAddress` -- Address of the ComplianceGuard contract.
- `reserveApiUrl` -- Base URL of the reserve/bank API.
- `owner` -- Workflow owner address (for DON vault secret access).
- `onchainLiabilities` -- Total liabilities value (wei-denominated string).

## Secrets

The workflow references a `reserveApiKey` secret from the DON vault. Configure it in `secrets.yaml` at the CRE project root.

## Setup

```
bun install
```

## Simulate

From the CRE project root:

```
cre workflow simulate cre/reserve-watchdog --target=staging-settings
```

## Deploy

```
cre workflow deploy cre/reserve-watchdog --target=production-settings
```
