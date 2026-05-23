"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface ReferralInfo {
  referralCode: string;
  totalReferred: number;
  totalEarned: number;
  pendingClaim: number;
  referrals: {
    address: string;
    amount: number;
    earnedUsdt: number;
    timestamp: number;
  }[];
}

export function useReferralInfo(address?: string) {
  return useQuery<ReferralInfo>({
    queryKey: ["referral", address],
    queryFn: async () => {
      const res = await fetch(`/api/referral/${address}`);
      if (!res.ok) throw new Error("Failed to fetch referral info");
      return res.json();
    },
    enabled: !!address,
    refetchInterval: 60_000,
  });
}

export function useClaimReferral() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Replace with contract call when deployed
      const res = await fetch("/api/referral/claim", {
        method: "POST",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Claim failed");
      }

      return res.json();
    },
    onSuccess: (_data, _vars, _ctx) => {
      queryClient.invalidateQueries({ queryKey: ["referral"] });
    },
  });
}

export function generateReferralLink(address: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}?ref=${address}`;
}
