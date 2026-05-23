import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function deriveReferralCode(address: string): string {
  return address.slice(0, 8).toUpperCase();
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;

  if (!address || address.length < 8) {
    return NextResponse.json({ error: 'Invalid wallet address' }, { status: 400 });
  }

  try {
    const referrals = await prisma.referral.findMany({
      where: { referrerAddress: address },
    });

    let totalEarned = 0;
    let pendingPayout = 0;
    for (const r of referrals) {
      if (r.paid) {
        totalEarned += r.commissionUSDT;
      } else {
        pendingPayout += r.commissionUSDT;
      }
    }

    return NextResponse.json({
      totalEarned,
      pendingPayout,
      referredCount: referrals.length,
      referralCode: deriveReferralCode(address),
    });
  } catch {
    return NextResponse.json({
      totalEarned: 0,
      pendingPayout: 0,
      referredCount: 0,
      referralCode: deriveReferralCode(address),
    });
  }
}
