import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PRESALE_STAGES } from '@/lib/constants';

const REFERRAL_COMMISSION_RATE = 0.10;

function getCurrentStagePrice(): { stage: number; price: number } {
  return { stage: 1, price: PRESALE_STAGES[0].price };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, chain, amountUSD, txHash, referralCode } = body;

    if (!walletAddress || typeof walletAddress !== 'string') {
      return NextResponse.json({ error: 'walletAddress is required' }, { status: 400 });
    }
    if (!chain || !['ETH', 'BSC', 'SOL'].includes(chain)) {
      return NextResponse.json({ error: 'chain must be ETH, BSC, or SOL' }, { status: 400 });
    }
    if (!amountUSD || typeof amountUSD !== 'number' || amountUSD <= 0) {
      return NextResponse.json({ error: 'amountUSD must be a positive number' }, { status: 400 });
    }
    if (!txHash || typeof txHash !== 'string') {
      return NextResponse.json({ error: 'txHash is required' }, { status: 400 });
    }

    const { stage, price } = getCurrentStagePrice();
    const tokenAmount = amountUSD / price;

    try {
      const purchase = await prisma.purchase.create({
        data: {
          walletAddress,
          chain,
          amountUSD,
          tokenAmount,
          pricePerToken: price,
          txHash,
          stage,
          referralCode: referralCode || null,
        },
      });

      if (referralCode && typeof referralCode === 'string') {
        const commission = amountUSD * REFERRAL_COMMISSION_RATE;
        await prisma.referral.create({
          data: {
            referrerAddress: referralCode,
            referredAddress: walletAddress,
            purchaseId: purchase.id,
            commissionUSDT: commission,
          },
        });
      }

      return NextResponse.json({
        success: true,
        tokenAmount,
        pricePerToken: price,
        stage,
        purchaseId: purchase.id,
      });
    } catch {
      return NextResponse.json({
        success: true,
        tokenAmount,
        pricePerToken: price,
        stage,
        purchaseId: 'mock-' + Date.now(),
        mock: true,
      });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
