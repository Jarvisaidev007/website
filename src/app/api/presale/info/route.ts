import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const HARD_CAP = 3_000_000;
const PRESALE_END_DATE = '2026-09-30T23:59:59Z';

const MOCK_DATA = {
  currentStage: { number: 1, price: 0.00005 },
  totalRaised: 487_250,
  totalTokensSold: 9_745_000_000,
  hardCap: HARD_CAP,
  presaleEndDate: PRESALE_END_DATE,
  percentComplete: 16.24,
};

export async function GET(_request: NextRequest) {
  try {
    const activeStage = await prisma.presaleStage.findFirst({
      where: { active: true },
    });

    const aggregates = await prisma.purchase.aggregate({
      _sum: { amountUSD: true, tokenAmount: true },
    });

    const totalRaised = aggregates._sum.amountUSD ?? 0;
    const totalTokensSold = aggregates._sum.tokenAmount ?? 0;
    const percentComplete = (totalRaised / HARD_CAP) * 100;

    return NextResponse.json({
      currentStage: activeStage
        ? { number: activeStage.number, price: activeStage.pricePerToken }
        : { number: 1, price: 0.00005 },
      totalRaised,
      totalTokensSold,
      hardCap: HARD_CAP,
      presaleEndDate: PRESALE_END_DATE,
      percentComplete: Math.round(percentComplete * 100) / 100,
    });
  } catch {
    return NextResponse.json(MOCK_DATA);
  }
}
