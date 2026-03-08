export const riskRegistryAbi = [
  {
    type: "function",
    name: "getLatestRiskScore",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "timestamp", type: "uint256" },
          { name: "ethPrice", type: "int256" },
          { name: "btcPrice", type: "int256" },
          { name: "riskLevel", type: "uint8" },
          { name: "drawdownBps", type: "uint256" },
          { name: "alertTriggered", type: "bool" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getLatestSanctionsCheck",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "timestamp", type: "uint256" },
          { name: "subject", type: "address" },
          { name: "sanctioned", type: "bool" },
          { name: "checkHash", type: "bytes32" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getLatestReserveHealth",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "timestamp", type: "uint256" },
          { name: "totalReserves", type: "uint256" },
          { name: "totalLiabilities", type: "uint256" },
          { name: "healthRatioBps", type: "uint256" },
          { name: "undercollateralized", type: "bool" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "riskScoreCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "sanctionsCheckCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "reserveHealthCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "riskScores",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "timestamp", type: "uint256" },
      { name: "ethPrice", type: "int256" },
      { name: "btcPrice", type: "int256" },
      { name: "riskLevel", type: "uint8" },
      { name: "drawdownBps", type: "uint256" },
      { name: "alertTriggered", type: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "sanctionsChecks",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "timestamp", type: "uint256" },
      { name: "subject", type: "address" },
      { name: "sanctioned", type: "bool" },
      { name: "checkHash", type: "bytes32" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "reserveHealths",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "timestamp", type: "uint256" },
      { name: "totalReserves", type: "uint256" },
      { name: "totalLiabilities", type: "uint256" },
      { name: "healthRatioBps", type: "uint256" },
      { name: "undercollateralized", type: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
  },
  {
    type: "event",
    name: "RiskScoreRecorded",
    inputs: [
      { name: "timestamp", type: "uint256", indexed: true },
      { name: "riskLevel", type: "uint8", indexed: false },
      { name: "drawdownBps", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "SanctionsCheckRecorded",
    inputs: [
      { name: "timestamp", type: "uint256", indexed: true },
      { name: "subject", type: "address", indexed: true },
      { name: "sanctioned", type: "bool", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ReserveHealthRecorded",
    inputs: [
      { name: "timestamp", type: "uint256", indexed: true },
      { name: "healthRatioBps", type: "uint256", indexed: false },
      { name: "undercollateralized", type: "bool", indexed: false },
    ],
  },
  {
    type: "event",
    name: "OCPAttestationRecorded",
    inputs: [
      { name: "attestationType", type: "bytes32", indexed: true },
      { name: "subject", type: "address", indexed: true },
      { name: "approved", type: "bool", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
      { name: "dataHash", type: "bytes32", indexed: false },
    ],
  },
] as const;

export const complianceGuardAbi = [
  {
    type: "function",
    name: "paused",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "blocked",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "checkTransferAllowed",
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "manualUnpause",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "manualUnblock",
    inputs: [{ name: "account", type: "address" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "AddressBlocked",
    inputs: [
      { name: "account", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ProtocolPaused",
    inputs: [
      { name: "reason", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ProtocolUnpaused",
    inputs: [{ name: "timestamp", type: "uint256", indexed: false }],
  },
] as const;

export const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "symbol",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "decimals",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "view",
  },
] as const;
