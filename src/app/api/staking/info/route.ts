import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const MOCK_DATA = {
  totalStaked: 1_250_000_000,
  apy: 250,
  lockPeriod: 30,
  totalRewardsDistributed: 45_000_000,
};

export async function GET(_request: NextRequest) {
  try {
    const activePositions = await prisma.stakingPosition.aggregate({
      where: { active: true },
      _sum: { amount: true },
    });

    const allPositions = await prisma.stakingPosition.aggregate({
      _sum: { claimedRewards: true },
    });

    const totalStaked = activePositions._sum.amount ?? 0;
    const totalRewardsDistributed = allPositions._sum.claimedRewards ?? 0;

    if (totalStaked === 0 && totalRewardsDistributed === 0) {
      return NextResponse.json(MOCK_DATA);
    }

    return NextResponse.json({
      totalStaked,
      apy: 250,
      lockPeriod: 30,
      totalRewardsDistributed,
    });
  } catch {
    return NextResponse.json(MOCK_DATA);
  }
}
