"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface PresaleInfo {
  currentStage: number;
  price: number;
  totalRaised: number;
  stageCap: number;
  stageRaised: number;
  tokensSold: number;
  endTime: number;
}

interface Purchase {
  address: string;
  amount: number;
  cost: number;
  chain: string;
  timestamp: number;
  txHash: string;
}

interface BuyTokensParams {
  amount: number;
  chain: string;
  referralCode?: string;
}

export function usePresaleInfo() {
  return useQuery<PresaleInfo>({
    queryKey: ["presale", "info"],
    queryFn: async () => {
      const res = await fetch("/api/presale/info");
      if (!res.ok) throw new Error("Failed to fetch presale info");
      return res.json();
    },
    refetchInterval: 15_000,
  });
}

export function useRecentPurchases() {
  return useQuery<Purchase[]>({
    queryKey: ["presale", "purchases"],
    queryFn: async () => {
      const res = await fetch("/api/presale/purchases");
      if (!res.ok) throw new Error("Failed to fetch purchases");
      return res.json();
    },
    refetchInterval: 30_000,
  });
}

export function useBuyTokens() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount, chain, referralCode }: BuyTokensParams) => {
      if (amount <= 0) throw new Error("Amount must be greater than 0");

      // TODO: Replace with actual contract interaction via useWriteContract
      // when presale contract is deployed
      const res = await fetch("/api/presale/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, chain, referralCode }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Purchase failed");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presale"] });
    },
  });
}
