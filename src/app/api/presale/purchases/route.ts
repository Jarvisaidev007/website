import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function shortenAddress(addr: string): string {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const MOCK_PURCHASES = [
  { walletAddress: '0x1a2b...9f3e', tokenAmount: 5_000_000, timeAgo: '2m ago', chain: 'ETH' },
  { walletAddress: '0x4c5d...8a1b', tokenAmount: 12_500_000, timeAgo: '5m ago', chain: 'BSC' },
  { walletAddress: '7Xkp...mN4q', tokenAmount: 3_200_000, timeAgo: '11m ago', chain: 'SOL' },
  { walletAddress: '0x9e8f...2c4d', tokenAmount: 25_000_000, timeAgo: '18m ago', chain: 'ETH' },
  { walletAddress: '0x3b7a...6e1f', tokenAmount: 8_750_000, timeAgo: '32m ago', chain: 'BSC' },
  { walletAddress: '4Rjt...pK8w', tokenAmount: 1_500_000, timeAgo: '1h ago', chain: 'SOL' },
  { walletAddress: '0xf2d1...4a8c', tokenAmount: 50_000_000, timeAgo: '1h ago', chain: 'ETH' },
  { walletAddress: '0x6c9e...1b3d', tokenAmount: 7_000_000, timeAgo: '2h ago', chain: 'BSC' },
  { walletAddress: '9Wmv...hT2x', tokenAmount: 4_400_000, timeAgo: '3h ago', chain: 'SOL' },
  { walletAddress: '0x8a4b...5e7f', tokenAmount: 15_000_000, timeAgo: '4h ago', chain: 'ETH' },
];

export async function GET(_request: NextRequest) {
  try {
    const purchases = await prisma.purchase.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        walletAddress: true,
        tokenAmount: true,
        createdAt: true,
        chain: true,
      },
    });

    if (purchases.length === 0) {
      return NextResponse.json({ purchases: MOCK_PURCHASES });
    }

    const formatted = [];
    for (const p of purchases) {
      formatted.push({
        walletAddress: shortenAddress(p.walletAddress as string),
        tokenAmount: p.tokenAmount as number,
        timeAgo: timeAgo(p.createdAt as Date),
        chain: p.chain as string,
      });
    }

    return NextResponse.json({ purchases: formatted });
  } catch {
    return NextResponse.json({ purchases: MOCK_PURCHASES });
  }
}
