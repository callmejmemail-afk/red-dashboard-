"use client";

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell
} from "recharts";
import KpiCard from "@/components/kpi/KpiCard";
import ChartContainer from "@/components/charts/ChartContainer";
import InsightPanel from "@/components/insights/InsightPanel";
import { formatKRW, formatKRWCompact, formatPercent, formatRoas, formatMonth } from "@/lib/formatters";
import { getView1Insights } from "@/lib/insights";
import type { Insight } from "@/types";

interface View1Data {
  kpi: {
    revenue: number; prevRevenue: number;
    adSpend: number; prevAdSpend: number;
    roas: number; prevRoas: number;
    conversions: number; prevConversions: number;
    occupancy: number; prevOccupancy: number;
  };
  monthly: { month: string; adSpend: number; revenue: number; roas: number }[];
  channelRoas: { channel: string; roas: number }[];
  monthlyReservation: Record<string, number | string>[];
  platforms: string[];
  insightData: {
    monthlyRoas: { month: string; roas: number }[];
    directBookingShare: number;
    recentMonths: { month: string; adSpend: number; conversions: number }[];
  };
}

const CHART_COLORS = ["#C8102E", "#1A1A1A", "#FFCC00", "#0055FF", "#D97706", "#16A34A"];

function pctDelta(curr: number, prev: number): { str: string; dir: "up" | "down" | "neutral" } {
  if (!prev) return { str: "—", dir: "neutral" };
  const pct = ((curr - prev) / prev) * 100;
  return { str: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, dir: pct >= 0 ? "up" : "down" };
}

export default function View1Executive({ data }: { data: View1Data }) {
  const { kpi, monthly, channelRoas, monthlyReservation, platforms, insightData } = data;

  const insights: Insight[] = getView1Insights(insightData);

  const revDelta = pctDelta(kpi.revenue, kpi.prevRevenue);
  const spendDelta = pctDelta(kpi.adSpend, kpi.prevAdSpend);
  const convDelta = pctDelta(kpi.conversions, kpi.prevConversions);
  const occDelta = pctDelta(kpi.occupancy, kpi.prevOccupancy);
  const roasDiff = kpi.roas - kpi.prevRoas;

  return (
    <div className="flex flex-col gap-6">
      {/* KPI 5개 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard
          label="마케팅 기여 매출"
          value={formatKRWCompact(kpi.revenue)}
          delta={revDelta.str}
          deltaDirection={revDelta.dir}
          deltaPositiveIsGood={true}
          subLabel="전월 대비"
          estimated
        />
        <KpiCard
          label="전체 ROAS"
          value={formatRoas(kpi.roas)}
          delta={`${roasDiff >= 0 ? "+" : ""}${roasDiff.toFixed(1)} (목표 3.5)`}
          deltaDirection={kpi.roas >= 3.5 ? "up" : "down"}
          deltaPositiveIsGood={true}
          subLabel="목표 대비"
        />
        <KpiCard
          label="총 광고비"
          value={formatKRWCompact(kpi.adSpend)}
          delta={spendDelta.str}
          deltaDirection={spendDelta.dir}
          deltaPositiveIsGood={false}
          subLabel="전월 대비"
        />
        <KpiCard
          label="예약 전환수"
          value={`${kpi.conversions.toLocaleString("ko-KR")}건`}
          delta={convDelta.str}
          deltaDirection={convDelta.dir}
          deltaPositiveIsGood={true}
          subLabel="전월 대비"
        />
        <KpiCard
          label="객실 점유율"
          value={formatPercent(kpi.occupancy)}
          delta={occDelta.str}
          deltaDirection={occDelta.dir}
          deltaPositiveIsGood={true}
          subLabel="전년 동기 대비"
        />
      </div>

      {/* 차트 3개 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="월별 광고비 vs 기여 매출">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthly} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} tick={{ fontSize: 11 }} width={60} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} tick={{ fontSize: 11 }} width={60} />
              <Tooltip formatter={(v) => formatKRW(Number(v))} labelFormatter={(l) => formatMonth(String(l))} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="adSpend" name="광고비" stroke="#C8102E" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="revenue" name="기여 매출" stroke="#1A1A1A" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="채널별 ROAS 순위">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={channelRoas}
              layout="vertical"
              margin={{ top: 4, right: 16, bottom: 0, left: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={80} />
              <Tooltip formatter={(v) => formatRoas(Number(v))} />
              <Bar dataKey="roas" name="ROAS" radius={0}>
                {channelRoas.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? "#C8102E" : i === channelRoas.length - 1 ? "#DC2626" : "#1A1A1A"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      <ChartContainer title="월별 예약 플랫폼 기여 매출 비중">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={monthlyReservation} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} tick={{ fontSize: 11 }} width={60} />
            <Tooltip formatter={(v) => formatKRW(Number(v))} labelFormatter={(l) => formatMonth(String(l))} />
            <Legend />
            {platforms.map((p, i) => (
              <Bar key={p} dataKey={p} stackId="a" fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>

      {/* 인사이트 */}
      <InsightPanel insights={insights} />
    </div>
  );
}
