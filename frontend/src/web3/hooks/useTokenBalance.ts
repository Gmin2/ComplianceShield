import { useAccount, useReadContract } from "wagmi";
import { contracts } from "../addresses";
import { erc20Abi } from "../abis";

export function useTokenBalance() {
  const { address } = useAccount();

  const { data, isLoading } = useReadContract({
    address: contracts.token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 15_000,
    },
  });

  const balance = data !== undefined ? String(data) : "0";

  return { balance, isLoading };
}
