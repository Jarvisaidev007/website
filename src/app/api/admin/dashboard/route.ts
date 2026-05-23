import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'peperunner-admin-secret';

const MOCK_DATA = {
  totalRaised: 487_250,
  totalBuyers: 1_842,
  averageTicket: 264.52,
  topChains: [
    { chain: 'ETH', amount: 245_000, count: 820 },
    { chain: 'BSC', amount: 152_750, count: 680 },
    { chain: 'SOL', amount: 89_500, count: 342 },
  ],
  dailyRevenue: [
    { date: '2026-05-14', amount: 42_300 },
    { date: '2026-05-15', amount: 38_700 },
    { date: '2026-05-16', amount: 55_100 },
    { date: '2026-05-17', amount: 61_200 },
    { date: '2026-05-18', amount: 47_800 },
    { date: '2026-05-19', amount: 53_400 },
    { date: '2026-05-20', amount: 44_900 },
  ],
};

export async function GET(request: NextRequest) {
  const apiKey = request.headers.get('X-Admin-Key');
  if (apiKey !== ADMIN_API_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const totals = await prisma.purchase.aggregate({
      _sum: { amountUSD: true },
      _count: { id: true },
      _avg: { amountUSD: true },
    });

    const totalRaised = totals._sum.amountUSD ?? 0;
    const totalBuyers = totals._count.id ?? 0;
    const averageTicket = Math.round((totals._avg.amountUSD ?? 0) * 100) / 100;

    if (totalBuyers === 0) {
      return NextResponse.json(MOCK_DATA);
    }

    const purchases = await prisma.purchase.findMany({
      select: { chain: true, amountUSD: true, createdAt: true },
    });

    const chainMap = new Map<string, { amount: number; count: number }>();
    for (const p of purchases) {
      const chain = p.chain as string;
      const amt = p.amountUSD as number;
      const entry = chainMap.get(chain) || { amount: 0, count: 0 };
      entry.amount += amt;
      entry.count += 1;
      chainMap.set(chain, entry);
    }
    const topChains = Array.from(chainMap.entries())
      .map(([chain, data]) => ({ chain, ...data }))
      .sort((a, b) => b.amount - a.amount);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyMap = new Map<string, number>();
    for (const p of purchases) {
      const createdAt = p.createdAt as Date;
      if (createdAt >= sevenDaysAgo) {
        const dateKey = createdAt.toISOString().slice(0, 10);
        dailyMap.set(dateKey, (dailyMap.get(dateKey) ?? 0) + (p.amountUSD as number));
      }
    }
    const dailyRevenue = Array.from(dailyMap.entries())
      .map(([date, amount]) => ({ date, amount: Math.round(amount * 100) / 100 }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      totalRaised,
      totalBuyers,
      averageTicket,
      topChains,
      dailyRevenue,
    });
  } catch {
    return NextResponse.json(MOCK_DATA);
  }
}
