# Risk Sentinel

CRE workflow that monitors market conditions and computes risk scores using Chainlink Data Feeds.

## How It Works

Triggered on a cron schedule (default: every 5 minutes). Each execution:

1. Fetches ETH/USD and BTC/USD prices from Chainlink Data Feed contracts via `latestRoundData()`.
2. Computes drawdown in basis points by comparing current prices against configured baseline values. Takes the maximum drawdown across both assets.
3. Classifies the risk level based on configurable thresholds: SAFE (below elevated threshold), ELEVATED (above elevated, below critical), or CRITICAL (above critical threshold).
4. Encodes a risk score report (timestamp, ETH price, BTC price, risk level, drawdown bps, alert flag) and writes it to the RiskRegistry contract via `onReport`.
5. If the risk level is CRITICAL, sends a separate pause report to ComplianceGuard, which halts all guarded transfers across the protocol.

## Configuration

Defined in `config.staging.json` and `config.production.json`:

- `schedule` -- Cron expression for trigger frequency.
- `evms[0].chainSelectorName` -- Target chain (e.g., `ethereum-testnet-sepolia`).
- `evms[0].riskRegistryAddress` -- Address of the RiskRegistry contract.
- `evms[0].complianceGuardAddress` -- Address of the ComplianceGuard contract.
- `evms[0].ethFeedAddress` -- Chainlink ETH/USD Data Feed address.
- `evms[0].btcFeedAddress` -- Chainlink BTC/USD Data Feed address.
- `elevatedDrawdownBps` -- Drawdown threshold (bps) for ELEVATED risk level.
- `criticalDrawdownBps` -- Drawdown threshold (bps) for CRITICAL risk level.
- `previousEthPrice` / `previousBtcPrice` -- Baseline prices for drawdown calculation (8 decimal format).

## Setup

```
bun install
```

## Simulate

From the CRE project root:

```
cre workflow simulate cre/risk-sentinel --target=staging-settings
```

## Deploy

```
cre workflow deploy cre/risk-sentinel --target=production-settings
```
