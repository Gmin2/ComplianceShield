# Sanctions Guard

CRE workflow that screens Ethereum addresses against sanctions lists using Confidential HTTP.

## How It Works

Triggered by an HTTP request (on demand). When a transfer check is submitted:

1. Parses the incoming payload containing the address to check, the token, amount, and action type.
2. Calls the sanctions screening API via Confidential HTTP. The API key is stored as a DON vault secret and injected inside the TEE at runtime -- node operators never see the credential.
3. Receives the screening result: whether the address is sanctioned and which lists matched (OFAC-SDN, EU-Sanctions, etc.).
4. Encodes a sanctions check attestation (timestamp, subject address, sanctioned flag, deterministic check hash) and writes it to the RiskRegistry contract via `onReport`. This creates a permanent, tamper-proof on-chain record.
5. If the address is sanctioned, sends a block report to ComplianceGuard, which permanently prevents that address from participating in any guarded transfer.

## Confidential Compute

The sanctions API call uses `ConfidentialHTTPClient` from the CRE SDK. The API key is referenced as `{{.sanctionsApiKey}}` in the request headers and resolved from the DON vault secrets at execution time inside the TEE. This means:

- The API key is encrypted at rest and in transit.
- Node operators cannot read the key, even though they execute the workflow.
- The sanctions provider cannot be identified by observing on-chain data.

## Configuration

Defined in `config.staging.json` and `config.production.json`:

- `evms[0].chainSelectorName` -- Target chain.
- `evms[0].riskRegistryAddress` -- Address of the RiskRegistry contract.
- `evms[0].complianceGuardAddress` -- Address of the ComplianceGuard contract.
- `sanctionsApiUrl` -- Base URL of the sanctions screening API.
- `owner` -- Workflow owner address (for DON vault secret access).

## Secrets

The workflow references a `sanctionsApiKey` secret from the DON vault. Configure it in `secrets.yaml` at the CRE project root.

## Setup

```
bun install
```

## Simulate

From the CRE project root:

```
cre workflow simulate cre/sanctions-guard --target=staging-settings
```

## Deploy

```
cre workflow deploy cre/sanctions-guard --target=production-settings
```
