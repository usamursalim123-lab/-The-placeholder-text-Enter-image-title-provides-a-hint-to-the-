'use client';

import React, { useState } from 'react';
import type { CurrencyCode } from '@/lib/currency';
import { formatUsdPrice } from '@/lib/currency';
import type { YearlyAmortizationRow } from '@/lib/mortgage';

interface PrincipalInterestDonutProps {
  loanAmountUsd: number;
  totalInterestUsd: number;
  principalRatio: number;
  interestRatio: number;
  currency: CurrencyCode;
}

export function PrincipalInterestDonut({
  loanAmountUsd,
  totalInterestUsd,
  principalRatio,
  interestRatio,
  currency,
}: PrincipalInterestDonutProps) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const principalLen = (Math.max(0, Math.min(100, principalRatio)) / 100) * circumference;
  const interestLen = circumference - principalLen;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0">
        <svg viewBox="0 0 164 164" className="w-full h-full -rotate-90" role="img" aria-label="Principal versus interest donut chart">
          <circle
            cx="82"
            cy="82"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="18"
            className="text-[#0B2B2B]/10 dark:text-[#FFFDF8]/10"
          />
          <circle
            cx="82"
            cy="82"
            r={radius}
            fill="none"
            stroke="#9DB4A0"
            strokeWidth="18"
            strokeDasharray={`${principalLen} ${circumference}`}
            strokeDashoffset={0}
            className="transition-all duration-300"
          />
          <circle
            cx="82"
            cy="82"
            r={radius}
            fill="none"
            stroke="#C8643C"
            strokeWidth="18"
            strokeDasharray={`${interestLen} ${circumference}`}
            strokeDashoffset={-principalLen}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] font-semibold">
            Principal
          </span>
          <span className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
            {Math.round(principalRatio)}%
          </span>
        </div>
      </div>

      <div className="space-y-3 text-sm w-full">
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/55">
          <span className="flex items-center gap-2 text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD]">
            <span className="w-3 h-3 rounded-sm bg-[#9DB4A0] shrink-0" />
            Loan Principal ({principalRatio.toFixed(1)}%)
          </span>
          <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
            {formatUsdPrice(loanAmountUsd, currency, { compact: true })}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/55">
          <span className="flex items-center gap-2 text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD]">
            <span className="w-3 h-3 rounded-sm bg-[#C8643C] shrink-0" />
            Total Interest ({interestRatio.toFixed(1)}%)
          </span>
          <span className="font-semibold text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
            {formatUsdPrice(totalInterestUsd, currency, { compact: true })}
          </span>
        </div>
      </div>
    </div>
  );
}

interface BalanceStackedAreaChartProps {
  yearlyRows: YearlyAmortizationRow[];
  initialLoanUsd: number;
  currency: CurrencyCode;
}

export function BalanceStackedAreaChart({
  yearlyRows,
  initialLoanUsd,
  currency,
}: BalanceStackedAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (yearlyRows.length === 0 || initialLoanUsd <= 0) {
    return (
      <div className="h-56 flex items-center justify-center text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
        Adjust loan amount above zero to view repayment trajectory.
      </div>
    );
  }

  const width = 560;
  const height = 210;
  const padL = 12;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const points = [
    {
      year: 0,
      balance: initialLoanUsd,
      cumPrincipal: 0,
      cumInterest: 0,
    },
    ...yearlyRows.map((r) => ({
      year: r.year,
      balance: r.endingBalance,
      cumPrincipal: r.cumulativePrincipal,
      cumInterest: r.cumulativeInterest,
    })),
  ];

  const maxY = Math.max(
    initialLoanUsd,
    ...points.map((p) => p.balance + p.cumInterest)
  );

  const xFor = (idx: number) =>
    padL + (idx / Math.max(1, points.length - 1)) * chartW;
  const yFor = (val: number) =>
    padT + chartH - (Math.max(0, val) / Math.max(1, maxY)) * chartH;

  // Stacked areas: Bottom = Remaining Balance, Top = Cumulative Interest
  const balanceLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xFor(i).toFixed(1)},${yFor(p.balance).toFixed(1)}`)
    .join(' ');
  const balanceArea = `${balanceLine} L${xFor(points.length - 1).toFixed(1)},${(padT + chartH).toFixed(1)} L${xFor(0).toFixed(1)},${(padT + chartH).toFixed(1)} Z`;

  const totalLine = points
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${xFor(i).toFixed(1)},${yFor(p.balance + p.cumInterest).toFixed(1)}`
    )
    .join(' ');
  const reverseBalance = [...points]
    .reverse()
    .map(
      (p, revIdx) =>
        `L${xFor(points.length - 1 - revIdx).toFixed(1)},${yFor(p.balance).toFixed(1)}`
    )
    .join(' ');
  const interestStackedArea = `${totalLine} ${reverseBalance} Z`;

  const activeIndex = hoveredIdx ?? Math.floor(points.length / 2);
  const activePoint = points[Math.min(activeIndex, points.length - 1)];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#1B1B1B] dark:text-[#F3EBDD]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0B2B2B] dark:bg-[#9DB4A0]" />
            Remaining Balance
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#1B1B1B] dark:text-[#F3EBDD]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#C8643C]" />
            Cumulative Interest
          </span>
        </div>
        {activePoint && (
          <div className="tabular-nums text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0]">
            Year {activePoint.year}: Balance{' '}
            <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
              {formatUsdPrice(activePoint.balance, currency, { compact: true })}
            </strong>{' '}
            · Interest Paid{' '}
            <strong className="text-[#C8643C] dark:text-[#E8A34F]">
              {formatUsdPrice(activePoint.cumInterest, currency, { compact: true })}
            </strong>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-52 overflow-visible"
        role="img"
        aria-label="Stacked area chart of remaining loan balance and cumulative interest over time"
      >
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + chartH * t;
          return (
            <line
              key={t}
              x1={padL}
              x2={width - padR}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeDasharray="3 4"
              className="text-[#0B2B2B]/12 dark:text-[#F3EBDD]/12"
            />
          );
        })}

        {/* Stacked Cumulative Interest */}
        <path d={interestStackedArea} fill="#C8643C" fillOpacity="0.28" />
        <path d={totalLine} fill="none" stroke="#C8643C" strokeWidth="2" />

        {/* Remaining Balance Area */}
        <path
          d={balanceArea}
          className="fill-[#0B2B2B]/22 dark:fill-[#9DB4A0]/32"
        />
        <path
          d={balanceLine}
          fill="none"
          className="stroke-[#0B2B2B] dark:stroke-[#9DB4A0]"
          strokeWidth="2.5"
        />

        {/* Interactive Vertical Hover Columns */}
        {points.map((p, idx) => {
          const x = xFor(idx);
          const colW = chartW / Math.max(1, points.length);
          const isActive = idx === activeIndex;
          return (
            <g key={p.year}>
              {isActive && (
                <>
                  <line
                    x1={x}
                    x2={x}
                    y1={padT}
                    y2={padT + chartH}
                    stroke="#E8A34F"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <circle cx={x} cy={yFor(p.balance)} r="4" fill="#0B2B2B" stroke="#FFFDF8" strokeWidth="1.5" />
                  <circle cx={x} cy={yFor(p.balance + p.cumInterest)} r="4" fill="#C8643C" stroke="#FFFDF8" strokeWidth="1.5" />
                </>
              )}
              <rect
                x={x - colW / 2}
                y={padT}
                width={Math.max(12, colW)}
                height={chartH}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              />
            </g>
          );
        })}

        {/* X Axis Year Labels */}
        {[0, Math.floor((points.length - 1) / 2), points.length - 1]
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .map((idx) => (
            <text
              key={idx}
              x={xFor(idx)}
              y={height - 6}
              textAnchor={
                idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'
              }
              className="fill-[#6B6B6B] dark:fill-[#9DB4A0] text-[10px] font-medium"
            >
              Yr {points[idx].year}
            </text>
          ))}
      </svg>
    </div>
  );
}
