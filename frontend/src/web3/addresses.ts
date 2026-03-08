export const contracts = {
  riskRegistry: "0x18325E75fe862D93bEC029303cCe280EbD0DDef2" as `0x${string}`,
  complianceGuard: "0xefC3837e4f568102AfbC053F5f71ab1BCC541d7d" as `0x${string}`,
  token: "0x765157b939a1C417991b29003aC3ad81ae6BebB1" as `0x${string}`,
  vault: "0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13" as `0x${string}`,
};

export const VAULT_API_BASE = import.meta.env.DEV
  ? "/api/vault"
  : "https://convergence2026-token-api.cldev.cloud";

export const EIP712_DOMAIN = {
  name: "CompliantPrivateTokenDemo",
  version: "0.0.1",
  chainId: 11155111,
  verifyingContract: contracts.vault,
} as const;
