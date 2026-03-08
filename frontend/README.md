# ComplianceShield Frontend

React application for interacting with ComplianceShield's on-chain contracts and private vault API. Provides real-time compliance monitoring, private token transfers, and CRE workflow visualization.

## Pages

**Dashboard** -- System health overview. Displays the current risk level, sanctions check count, reserve health ratio, and protocol status (active/paused), all read from on-chain contracts. Includes ETH/USD and BTC/USD price strips and two charts: drawdown history (area) and reserve health history (bar).

**Risk Monitor** -- Detailed risk analytics. Shows the full latest risk score (prices, drawdown, alert status) and reserve health (reserves, liabilities, ratio) with animated horizontal bar charts for historical data.

**Sanctions Check** -- Address screening interface. Enter any Ethereum address to check against sanctions lists. Shows the on-chain blocked status from ComplianceGuard and OCP attestation details. The bottom section displays the last 10 sanctions checks recorded in RiskRegistry.

**Private Transfers** -- Token transfer form with a compliance pipeline visualization. Users enter a recipient and amount, toggle privacy options (shielded address, hide sender), and submit. The transfer pipeline animates through four steps: on-chain compliance check, sanctions screening, shielded address resolution, and the private transfer via the vault API. Recent transactions are fetched from the vault API.

**Vault** -- Deposit and withdrawal interface for moving tokens between the public ERC20 and the private vault. Displays on-chain token balance alongside private vault balance. Supports withdrawal ticket requests and shielded address generation, both authenticated via EIP-712 signatures.

**Admin** -- Owner-only controls for ComplianceGuard. Supports manual unpause and address unblocking. Displays the list of blocked addresses (fetched from on-chain AddressBlocked events) and recent sanctions checks.

**Workflow Visualizer** -- Interactive node-graph visualization of the three CRE workflows (Risk Sentinel, Sanctions Guard, Reserve Watchdog) using React Flow. Nodes display live contract data: current prices, record counts, and protocol status. Edge animations reflect active data flow and conditional triggers.

## Web3 Integration

The frontend connects to Sepolia via wagmi v2 and viem. RainbowKit provides the wallet connection modal. Contract reads use multicall batching with 15-second polling (matching Sepolia block time). Vault API calls are authenticated with EIP-712 typed data signatures -- no session tokens or cookies.

A Vite dev proxy forwards `/api/vault/*` requests to the vault API at `convergence2026-token-api.cldev.cloud`, bypassing CORS restrictions during local development.

## Setup

```
pnpm install
pnpm dev
```

The dev server starts at `http://localhost:5173`.

## Build

```
pnpm build
```

Output is written to `dist/`.

## Key Dependencies

| Package | Purpose |
|---|---|
| wagmi 2.x | React hooks for Ethereum (contract reads, writes, account state) |
| viem | Low-level Ethereum interaction (ABI encoding, public client, logs) |
| @rainbow-me/rainbowkit | Wallet connection UI |
| @tanstack/react-query | Caching layer for contract reads |
| @xyflow/react | Node-graph rendering for workflow visualizer |
| recharts | Dashboard charts |
| motion | Page and element animations |
