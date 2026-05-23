"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface StakingInfo {
  totalStaked: number;
  apy: number;
  userStaked: number;
  pendingRewards: number;
  stakedAt: number;
}

export function useStakingInfo(address?: string) {
  return useQuery<StakingInfo>({
    queryKey: ["staking", "info", address],
    queryFn: async () => {
      const url = address
        ? `/api/staking/info?address=${address}`
        : "/api/staking/info";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch staking info");
      return res.json();
    },
    enabled: !!address,
    refetchInterval: 30_000,
  });
}

export function useStake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount }: { amount: number }) => {
      if (amount <= 0) throw new Error("Amount must be greater than 0");

      // TODO: Replace with useWriteContract call to staking contract
      const res = await fetch("/api/staking/stake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Stake failed");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staking"] });
    },
  });
}

export function useUnstake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount }: { amount: number }) => {
      if (amount <= 0) throw new Error("Amount must be greater than 0");

      // TODO: Replace with useWriteContract call to staking contract
      const res = await fetch("/api/staking/unstake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Unstake failed");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staking"] });
    },
  });
}
