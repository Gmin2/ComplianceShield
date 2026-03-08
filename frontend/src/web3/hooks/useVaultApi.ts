import { useState, useCallback } from "react";
import { useAccount, useSignTypedData } from "wagmi";
import { VAULT_API_BASE, EIP712_DOMAIN, contracts } from "../addresses";

async function postVault(endpoint: string, body: Record<string, unknown>) {
  const res = await fetch(`${VAULT_API_BASE}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Vault API error ${res.status}: ${text}`);
  }
  return res.json();
}

export function useVaultBalance() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    setError(null);
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const auth = await signTypedDataAsync({
        domain: EIP712_DOMAIN,
        types: {
          "Retrieve Balances": [
            { name: "account", type: "address" },
            { name: "timestamp", type: "uint256" },
          ],
        },
        primaryType: "Retrieve Balances",
        message: { account: address, timestamp: BigInt(timestamp) },
      });
      const data = await postVault("/balances", { account: address, timestamp, auth });
      // Response: { balances: [{ token, amount }] }
      const tokenBalance = data.balances?.find(
        (b: { token: string }) => b.token.toLowerCase() === contracts.token.toLowerCase()
      );
      setBalance(tokenBalance?.amount ?? "0");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, [address, signTypedDataAsync]);

  return { balance, fetchBalance, isLoading, error };
}

export function useVaultTransfer() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const transfer = useCallback(
    async (recipient: string, amount: string, flags: string[]) => {
      if (!address) return;
      setIsLoading(true);
      setError(null);
      setResult(null);
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const auth = await signTypedDataAsync({
          domain: EIP712_DOMAIN,
          types: {
            "Private Token Transfer": [
              { name: "sender", type: "address" },
              { name: "recipient", type: "address" },
              { name: "token", type: "address" },
              { name: "amount", type: "uint256" },
              { name: "flags", type: "string[]" },
              { name: "timestamp", type: "uint256" },
            ],
          },
          primaryType: "Private Token Transfer",
          message: {
            sender: address,
            recipient: recipient as `0x${string}`,
            token: contracts.token,
            amount: BigInt(amount),
            flags,
            timestamp: BigInt(timestamp),
          },
        });
        const data = await postVault("/private-transfer", {
          account: address,
          recipient,
          token: contracts.token,
          amount,
          flags,
          timestamp,
          auth,
        });
        setResult(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    },
    [address, signTypedDataAsync]
  );

  return { transfer, isLoading, result, error };
}

export function useVaultWithdraw() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [isLoading, setIsLoading] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const withdraw = useCallback(
    async (amount: string) => {
      if (!address) return;
      setIsLoading(true);
      setError(null);
      setTicket(null);
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const auth = await signTypedDataAsync({
          domain: EIP712_DOMAIN,
          types: {
            "Withdraw Tokens": [
              { name: "account", type: "address" },
              { name: "token", type: "address" },
              { name: "amount", type: "uint256" },
              { name: "timestamp", type: "uint256" },
            ],
          },
          primaryType: "Withdraw Tokens",
          message: {
            account: address,
            token: contracts.token,
            amount: BigInt(amount),
            timestamp: BigInt(timestamp),
          },
        });
        const data = await postVault("/withdraw", {
          account: address,
          token: contracts.token,
          amount,
          timestamp,
          auth,
        });
        setTicket(data.ticket ?? data.txHash ?? JSON.stringify(data));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    },
    [address, signTypedDataAsync]
  );

  return { withdraw, isLoading, ticket, error };
}

export function useShieldedAddress() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [shieldedAddress, setShieldedAddress] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    setError(null);
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const auth = await signTypedDataAsync({
        domain: EIP712_DOMAIN,
        types: {
          "Generate Shielded Address": [
            { name: "account", type: "address" },
            { name: "timestamp", type: "uint256" },
          ],
        },
        primaryType: "Generate Shielded Address",
        message: { account: address, timestamp: BigInt(timestamp) },
      });
      const data = await postVault("/shielded-address", {
        account: address,
        timestamp,
        auth,
      });
      setShieldedAddress(data.address ?? JSON.stringify(data));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, [address, signTypedDataAsync]);

  return { shieldedAddress, generate, isLoading, error };
}

export function useVaultTransactions() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [transactions, setTransactions] = useState<Record<string, unknown>[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(
    async (cursor = "", limit = 20) => {
      if (!address) return;
      setIsLoading(true);
      setError(null);
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const auth = await signTypedDataAsync({
          domain: EIP712_DOMAIN,
          types: {
            "List Transactions": [
              { name: "account", type: "address" },
              { name: "timestamp", type: "uint256" },
              { name: "cursor", type: "string" },
              { name: "limit", type: "uint256" },
            ],
          },
          primaryType: "List Transactions",
          message: {
            account: address,
            timestamp: BigInt(timestamp),
            cursor,
            limit: BigInt(limit),
          },
        });
        const data = await postVault("/transactions", {
          account: address,
          timestamp,
          cursor,
          limit,
          auth,
        });
        setTransactions(data.transactions ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    },
    [address, signTypedDataAsync]
  );

  return { transactions, fetchTransactions, isLoading, error };
}
