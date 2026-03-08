# ComplianceShield Mock APIs

Local Express.js servers that simulate the external APIs called by CRE workflows during development. These replace the real sanctions screening and bank reserve endpoints so workflows can be tested without external dependencies.

## Setup

```
pnpm install
```

## Sanctions API

```
pnpm run sanctions
```

Simulates an OFAC/EU sanctions screening service. Responds to `GET /api/sanctions/check?address=<addr>` with a JSON result containing `sanctioned` (boolean) and `lists` (array of matching list names). Addresses containing "dead" are flagged as sanctioned for testing purposes. Requires an `X-Api-Key` header.

## Reserve API

```
pnpm run reserves
```

Simulates a bank reserve reporting service. Responds to `GET /api/reserves/status` with a JSON result containing `totalReserves`, `currency`, and `verified` fields. Returns configurable reserve amounts for testing different health ratio scenarios. Requires an `X-Api-Key` header.

## Usage with CRE Workflows

The CRE workflow configs (`config.staging.json`) reference these local endpoints. When running `cre workflow simulate`, point the API URLs to `http://localhost:<port>` where these mock servers are running. The API key can be any non-empty string (the mocks validate presence, not value).
