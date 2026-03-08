import { useReadContract, useReadContracts, useWriteContract, useAccount } from "wagmi";
import { contracts } from "../addresses";
import { complianceGuardAbi } from "../abis";

export function useComplianceGuard() {
  const contract = { address: contracts.complianceGuard, abi: complianceGuardAbi } as const;

  const { data, isLoading } = useReadContracts({
    contracts: [
      { ...contract, functionName: "paused" },
      { ...contract, functionName: "owner" },
    ],
    query: { refetchInterval: 15_000 },
  });

  const paused = data?.[0]?.status === "success" ? (data[0].result as boolean) : false;
  const owner = data?.[1]?.status === "success" ? (data[1].result as `0x${string}`) : undefined;

  return { paused, owner, isLoading };
}

export function useIsBlocked(address: `0x${string}` | undefined) {
  const { data, isLoading } = useReadContract({
    address: contracts.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "blocked",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  return { blocked: (data as boolean) ?? false, isLoading };
}

export function useIsOwner() {
  const { address } = useAccount();
  const { owner } = useComplianceGuard();

  if (!address || !owner) return false;
  return address.toLowerCase() === owner.toLowerCase();
}

export function useUnpause() {
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  const unpause = () => {
    writeContract({
      address: contracts.complianceGuard,
      abi: complianceGuardAbi,
      functionName: "manualUnpause",
    });
  };

  return { unpause, isPending, isSuccess, error };
}

export function useUnblock() {
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  const unblock = (account: `0x${string}`) => {
    writeContract({
      address: contracts.complianceGuard,
      abi: complianceGuardAbi,
      functionName: "manualUnblock",
      args: [account],
    });
  };

  return { unblock, isPending, isSuccess, error };
}
