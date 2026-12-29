'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Coffee,
  CreditCard,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { usePOS } from '@/lib/pos-store';
import {
  DAILY_BASELINE,
  INITIAL_TOP_ITEMS,
  INITIAL_WEEKLY_TREND,
  STORE_INFO,
} from '@/lib/seed-data';
import { formatLKR } from '@/lib/types';
import { cn } from '@/lib/utils';

export function DashboardView() {
  const { products, sessionNewSales } = usePOS();

  const metrics = useMemo(() => {
    let extraRev = 0;
    let extraProfit = 0;
    let extraCash = 0;
    let extraCard = 0;
    let extraQr = 0;
    const itemMap = new Map<
      string,
      { productId: string; name: string; units: number; revenue: number }
    >();

    for (const base of INITIAL_TOP_ITEMS) {
      itemMap.set(base.productId, { ...base });
    }

    for (const sale of sessionNewSales) {
      extraRev += sale.total;
      extraProfit += sale.total - sale.totalCost;
      if (sale.paymentMethod === 'Cash') extraCash += sale.total;
      else if (sale.paymentMethod === 'Card') extraCard += sale.total;
      else extraQr += sale.total;

      for (const item of sale.items) {
        const existing = itemMap.get(item.productId);
        if (existing) {
          existing.units += item.qty;
          existing.revenue += item.lineTotal;
        } else {
          itemMap.set(item.productId, {
            productId: item.productId,
            name: item.name,
            units: item.qty,
            revenue: item.lineTotal,
          });
        }
      }
    }

    const totalRevenue = DAILY_BASELINE.revenue + extraRev;
    const totalProfit = DAILY_BASELINE.profit + extraProfit;
    const totalBills = DAILY_BASELINE.bills + sessionNewSales.length;
    const revDeltaPct =
      DAILY_BASELINE.yesterdayRevenue > 0
        ? Math.round(
            ((totalRevenue - DAILY_BASELINE.yesterdayRevenue) /
              DAILY_BASELINE.yesterdayRevenue) *
              1000
          ) / 10
        : 0;
    const marginPct =
      totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

    const cardTotal = DAILY_BASELINE.cardTotal + extraCard;
    const cashTotal = DAILY_BASELINE.cashTotal + extraCash;
    const qrTotal = DAILY_BASELINE.qrTotal + extraQr;
    const breakdownSum = Math.max(1, cardTotal + cashTotal + qrTotal);

    const trend = INITIAL_WEEKLY_TREND.map((pt) =>
      pt.isToday ? { ...pt, revenue: totalRevenue } : pt
    );
    const maxTrend = Math.max(...trend.map((t) => t.revenue), 1);

    const topItems = Array.from(itemMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const lowStockCount = products.filter((p) => p.stock <= 10).length;

    return {
      totalRevenue,
      totalProfit,
      totalBills,
      revDeltaPct,
      marginPct,
      cardTotal,
      cashTotal,
      qrTotal,
      breakdownSum,
      trend,
      maxTrend,
      topItems,
      lowStockCount,
    };
  }, [products, sessionNewSales]);

  const paymentBars = [
    {
      label: 'Card Payments',
      value: metrics.cardTotal,
      pct: Math.round((metrics.cardTotal / metrics.breakdownSum) * 100),
      barClass: 'bg-gradient-to-r from-[#8A2520] via-[#D28A6A] to-[#F7E5D9]',
    },
    {
      label: 'Cash Drawer',
      value: metrics.cashTotal,
      pct: Math.round((metrics.cashTotal / metrics.breakdownSum) * 100),
      barClass: 'bg-gradient-to-r from-[#5A1815] to-[#D28A6A]',
    },
    {
      label: 'QR Pay',
      value: metrics.qrTotal,
      pct: Math.round((metrics.qrTotal / metrics.breakdownSum) * 100),
      barClass: 'bg-gradient-to-r from-[#4A1210] to-[#A96B54]',
    },
  ];

  return (
    <div className="px-4 sm:px-7 lg:px-10 py-6 lg:py-9 max-w-[1380px] mx-auto pb-28">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-accent mb-2">
            {STORE_INFO.displayDate} · {STORE_INFO.branch}
          </div>
          <h1 className="font-editorial text-[36px] sm:text-[44px] leading-[1.02] tracking-[-0.015em] text-cream font-normal">
            <span className="reveal-mask">
              <span className="reveal-line">Daily Reports</span>
            </span>
          </h1>
        </div>
        <Link
          href="/"
          className="self-start sm:self-auto h-10 px-5 rounded-full rubelle-pill-outline text-[12px] font-medium tracking-[0.05em] flex items-center gap-2 shrink-0"
        >
          Open Espresso Bar
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <div className="velvet-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-[0.16em]">
              Today&apos;s Revenue
            </span>
            <Wallet className="w-4 h-4 text-accent" />
          </div>
          <div>
            <div className="font-editorial text-[32px] text-cream leading-none tabular-nums">
              {formatLKR(metrics.totalRevenue)}
            </div>
            <div className="text-[12px] text-status-ok mt-2 tabular-nums">
              +{metrics.revDeltaPct}% vs yesterday
            </div>
          </div>
        </div>

        <div className="velvet-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-[0.16em]">
              Net Bar Margin
            </span>
            <TrendingUp className="w-4 h-4 text-accent" />
          </div>
          <div>
            <div className="font-editorial text-[32px] text-cream leading-none tabular-nums">
              {formatLKR(metrics.totalProfit)}
            </div>
            <div className="text-[12px] text-accent-soft mt-2 tabular-nums">
              {metrics.marginPct}% gross margin
            </div>
          </div>
        </div>

        <div className="velvet-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-[0.16em]">
              Orders &amp; Cups
            </span>
            <Coffee className="w-4 h-4 text-accent" />
          </div>
          <div>
            <div className="font-editorial text-[32px] text-cream leading-none tabular-nums">
              {metrics.totalBills}
            </div>
            <div className="text-[12px] text-text-muted mt-2 tabular-nums">
              Avg ticket {formatLKR(metrics.totalRevenue / Math.max(1, metrics.totalBills))}
            </div>
          </div>
        </div>

        <Link
          href="/inventory"
          className="velvet-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 group"
        >
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-[0.16em]">
              Low Stock Alerts
            </span>
            <AlertTriangle className="w-4 h-4 text-status-warn" />
          </div>
          <div>
            <div className="font-editorial text-[32px] text-cream leading-none tabular-nums">
              {metrics.lowStockCount}
            </div>
            <div className="text-[12px] text-accent-soft mt-2 flex items-center gap-1 group-hover:text-cream transition-colors">
              Review bar inventory
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </Link>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-7">
        {/* 7-day Revenue Trend */}
        <div className="lg:col-span-7 velvet-card rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h2 className="font-editorial text-[24px] text-cream leading-tight">
                7-Day Revenue
              </h2>
              <p className="text-[12px] text-text-dim mt-0.5">
                Daily bar settlement in LKR
              </p>
            </div>
            <span className="text-[11px] uppercase tracking-[0.16em] text-accent-soft">
              Today Peak
            </span>
          </div>

          <div className="h-[220px] grid grid-cols-7 gap-2.5 sm:gap-4 items-end pt-4">
            {metrics.trend.map((pt) => {
              const heightPct = Math.max(
                14,
                Math.round((pt.revenue / metrics.maxTrend) * 100)
              );
              return (
                <div
                  key={pt.day}
                  className="h-full flex flex-col items-center justify-end gap-2 group"
                >
                  <div className="font-mono text-[10px] text-text-dim group-hover:text-cream transition-colors tabular-nums">
                    {Math.round(pt.revenue / 1000)}k
                  </div>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={cn(
                        'w-full rounded-t-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        pt.isToday
                          ? 'bg-gradient-to-t from-[#4A1210] via-[#8A2520] to-[#F7E5D9] shadow-[0_0_24px_-6px_rgba(247,229,217,0.42)]'
                          : 'bg-gradient-to-t from-[#2F0A0B] to-[#6D2522]/80 group-hover:to-[#D28A6A]/85'
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      'text-[11.5px] font-medium',
                      pt.isToday ? 'text-cream' : 'text-text-dim'
                    )}
                  >
                    {pt.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Breakdown */}
        <div className="lg:col-span-5 velvet-card rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-editorial text-[24px] text-cream leading-tight">
                Payment Mix
              </h2>
              <p className="text-[12px] text-text-dim mt-0.5">
                Live breakdown by tender method
              </p>
            </div>
            <CreditCard className="w-4 h-4 text-accent mt-1.5" />
          </div>

          <div className="space-y-5 flex-1 flex flex-col justify-center">
            {paymentBars.map((bar) => (
              <div key={bar.label} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-cream">
                    {bar.label}
                  </span>
                  <span className="font-mono text-[12.5px] text-text-muted tabular-nums">
                    {formatLKR(bar.value)} · {bar.pct}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full velvet-well overflow-hidden">
                  <div
                    style={{ width: `${Math.max(4, bar.pct)}%` }}
                    className={cn(
                      'h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      bar.barClass
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Pouring Items Table */}
      <section className="velvet-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-border-velvet flex items-baseline justify-between gap-3">
          <div>
            <h2 className="font-editorial text-[24px] text-cream leading-tight">
              Top Pouring Items
            </h2>
            <p className="text-[12px] text-text-dim mt-0.5">
              Best-selling drinks and pastries today
            </p>
          </div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-text-dim">
            Ranked by revenue
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-velvet/70 text-[10.5px] uppercase tracking-[0.18em] text-text-dim">
                <th className="py-3 pl-6 pr-3 font-medium">Menu Item</th>
                <th className="py-3 px-3 font-medium text-right">Units</th>
                <th className="py-3 pl-3 pr-6 font-medium text-right">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-velvet/50">
              {metrics.topItems.map((item, idx) => (
                <tr
                  key={item.productId}
                  className="hover:bg-stage-mid/25 transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-accent w-5 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-[13.5px] font-medium text-cream">
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-[12.5px] text-text-muted tabular-nums">
                    {item.units}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right font-mono text-[13px] font-medium text-cream tabular-nums">
                    {formatLKR(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
