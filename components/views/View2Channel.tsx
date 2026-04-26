"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, LineChart, Line, Cell
} from "recharts";
import KpiCard from "@/components/kpi/KpiCard";
import ChartContainer from "@/components/charts/ChartContainer";
import InsightPanel from "@/components/insights/InsightPanel";
import { formatKRWCompact, formatPercent, formatRoas, formatMonth } from "@/lib/formatters";
import { getView2Insights } from "@/lib/insights";
import type { Insight } from "@/types";

const COLORS = ["#C8102E", "#1A1A1A", "#FFCC00", "#0055FF", "#D97706", "#16A34A", "#6B7280", "#e63b2e"];

interface View2Data {
  channels: { channel: string; adSpend: number; revenue: number; conversions: number; roas: number; conversionRate: number; budgetShare: number }[];
  top4Channels: string[];
  monthlyConvRate: Record<string, number | string>[];
  scatter: { channel: string; adSpend: number; roas: number; conversions: number }[];
  kpi: { topRoasChannel: string; topRoas: number; bottomRoasChannel: string; bottomRoas: number; avgConvRate: number; top3SpendShare: number };
  insightData: { channel: string; conversionRate: number; budgetShare: number; cpcDelta: number; conversions: number[] }[];
}

export default function View2Channel({ data }: { data: View2Data }) {
  const { channels, top4Channels, monthlyConvRate, scatter, kpi, insightData } = data;
  const insights: Insight[] = getView2Insights(insightData);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI 4개 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="최고 ROAS 채널" value={kpi.topRoasChannel} subLabel={`ROAS ${formatRoas(kpi.topRoas)}`} />
        <KpiCard label="최저 ROAS 채널" value={kpi.bottomRoasChannel} subLabel={`ROAS ${formatRoas(kpi.bottomRoas)}`} />
        <KpiCard label="채널별 평균 전환율" value={formatPercent(kpi.avgConvRate)} />
        <KpiCard label="상위 3채널 예산 집중도" value={formatPercent(kpi.top3SpendShare)} />
      </div>

      {/* 차트 4개 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="채널별 광고비 vs 전환수">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={channels} margin={{ top: 4, right: 16, bottom: 40, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="channel" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
              <YAxis yAxisId="left" tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} tick={{ fontSize: 11 }} width={55} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v, name) => name === "광고비" ? formatKRWCompact(Number(v)) : `${v}건`} />
              <Legend />
              <Bar yAxisId="left" dataKey="adSpend" name="광고비" fill="#C8102E" />
              <Bar yAxisId="right" dataKey="conversions" name="전환수" fill="#1A1A1A" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="채널별 ROAS 순위">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={channels} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 90 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v) => formatRoas(Number(v))} />
              <Bar dataKey="roas" name="ROAS" radius={0}>
                {channels.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="주요 채널 전환율 월별 추이">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyConvRate} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${v.toFixed(1)}%`} tick={{ fontSize: 11 }} width={45} />
              <Tooltip formatter={(v) => `${Number(v).toFixed(2)}%`} labelFormatter={(l) => formatMonth(String(l))} />
              <Legend />
              {top4Channels.map((ch, i) => (
                <Line key={ch} type="monotone" dataKey={ch} stroke={COLORS[i]} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="광고비 vs ROAS (채널별)">
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                type="number"
                dataKey="adSpend"
                name="광고비"
                tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`}
                tick={{ fontSize: 10 }}
              />
              <YAxis type="number" dataKey="roas" name="ROAS" tickFormatter={(v) => v.toFixed(1)} tick={{ fontSize: 11 }} width={35} />
              <ZAxis type="number" dataKey="conversions" range={[40, 400]} name="전환수" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-surface thick-border p-2 text-xs">
                      <p className="font-bold">{d.channel}</p>
                      <p>광고비: {formatKRWCompact(d.adSpend)}</p>
                      <p>ROAS: {formatRoas(d.roas)}</p>
                      <p>전환수: {d.conversions}건</p>
                    </div>
                  );
                }}
              />
              <Scatter data={scatter} fill="#C8102E" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      <InsightPanel insights={insights} />
    </div>
  );
}
