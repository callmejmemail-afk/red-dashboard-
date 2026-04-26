"use client";

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell
} from "recharts";
import KpiCard from "@/components/kpi/KpiCard";
import ChartContainer from "@/components/charts/ChartContainer";
import InsightPanel from "@/components/insights/InsightPanel";
import { formatPercent, formatMonth } from "@/lib/formatters";
import { getView4Insights } from "@/lib/insights";
import type { Insight } from "@/types";

const PLATFORM_COLORS: Record<string, string> = {
  "네이버 지도": "#03C75A",
  "구글 지도": "#4285F4",
  "에어비앤비": "#FF5A5F",
  "트립어드바이저": "#34E0A1",
};

function mentionColor(rate: number): string {
  if (rate >= 0.6) return "#16A34A";
  if (rate >= 0.3) return "#FFCC00";
  return "#DC2626";
}

interface View4Data {
  monthlyRating: Record<string, number | string>[];
  topKeywords: { keyword: string; count: number }[];
  heatmap: Record<string, number | string>[];
  weeklyMention: { week: string; 언급률: number }[];
  platforms: string[];
  engines: string[];
  queries: string[];
  kpi: {
    avgRating: number;
    lowestPlatform: string;
    lowestRating: number;
    thisMonthReviews: number;
    prevMonthReviews: number;
    aeoMentionRate: number;
    aeoPositiveRate: number;
  };
  insightData: {
    platformRatingDelta: { platform: string; delta: number }[];
    aeoGaps: { query: string; engine: string }[];
    lowReviewPlatforms: { platform: string; monthlyAvg: number }[];
  };
}

export default function View4Review({ data }: { data: View4Data }) {
  const { monthlyRating, topKeywords, heatmap, weeklyMention, platforms, engines, queries, kpi, insightData } = data;
  const insights: Insight[] = getView4Insights(insightData);

  const reviewDelta = kpi.prevMonthReviews > 0
    ? ((kpi.thisMonthReviews - kpi.prevMonthReviews) / kpi.prevMonthReviews * 100)
    : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* KPI 5개 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard label="전체 평균 평점" value={kpi.avgRating.toFixed(2)} subLabel="/ 5.0" />
        <KpiCard label="최저 평점 플랫폼" value={kpi.lowestPlatform} subLabel={`${kpi.lowestRating.toFixed(1)}점`} />
        <KpiCard
          label="이번 달 신규 리뷰"
          value={`${kpi.thisMonthReviews}건`}
          delta={`${reviewDelta >= 0 ? "+" : ""}${reviewDelta.toFixed(1)}%`}
          deltaDirection={reviewDelta >= 0 ? "up" : "down"}
          deltaPositiveIsGood={true}
          subLabel="전월 대비"
        />
        <KpiCard label="AEO 언급률" value={formatPercent(kpi.aeoMentionRate)} subLabel="최근 조사 주차" />
        <KpiCard label="AI 답변 긍정 비율" value={formatPercent(kpi.aeoPositiveRate)} subLabel="언급된 쿼리 중" />
      </div>

      {/* 차트 4개 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="플랫폼별 평균 평점 추이">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyRating} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
              <YAxis domain={[3.5, 5]} tickFormatter={(v) => v.toFixed(1)} tick={{ fontSize: 11 }} width={35} />
              <Tooltip labelFormatter={(l) => formatMonth(String(l))} formatter={(v) => Number(v).toFixed(2)} />
              <Legend />
              {platforms.map((p) => (
                <Line key={p} type="monotone" dataKey={p} stroke={PLATFORM_COLORS[p] ?? "#1A1A1A"} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="리뷰 키워드 빈도">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topKeywords} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 55 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="keyword" tick={{ fontSize: 11 }} width={55} />
              <Tooltip />
              <Bar dataKey="count" name="언급 횟수" radius={0}>
                {topKeywords.map((_, i) => (
                  <Cell key={i} fill={i < 4 ? "#C8102E" : "#1A1A1A"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* AEO 히트맵 */}
      <ChartContainer title="AEO 히트맵 — 쿼리별 AI 엔진 언급률">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-left p-2 font-heading font-bold text-xs uppercase tracking-widest border-b-2 border-outline bg-background">
                  쿼리
                </th>
                {engines.map((e) => (
                  <th key={e} className="p-2 text-center font-heading font-bold text-xs uppercase tracking-widest border-b-2 border-outline bg-background whitespace-nowrap">
                    {e}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmap.map((row, i) => (
                <tr key={i} className="border-b border-outline/20">
                  <td className="p-2 text-xs text-brand-black max-w-[160px] truncate">{row.query as string}</td>
                  {engines.map((e) => {
                    const rate = row[e] as number;
                    return (
                      <td key={e} className="p-2 text-center">
                        <span
                          className="inline-block w-8 h-8 text-xs font-bold leading-8 text-center thick-border"
                          style={{ backgroundColor: mentionColor(rate), color: "#fff" }}
                        >
                          {(rate * 100).toFixed(0)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-4 mt-3 text-xs text-muted">
            <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block" style={{ backgroundColor: "#16A34A" }} /> 60%+</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block" style={{ backgroundColor: "#FFCC00" }} /> 30~59%</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block" style={{ backgroundColor: "#DC2626" }} /> 0~29%</span>
          </div>
        </div>
      </ChartContainer>

      {/* AEO 언급률 추이 */}
      <ChartContainer title="AEO 주차별 언급률 추이">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weeklyMention} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="week" tick={{ fontSize: 10 }} interval={3} />
            <YAxis tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 11 }} width={40} />
            <Tooltip formatter={(v) => `${(Number(v) * 100).toFixed(1)}%`} />
            <Line type="monotone" dataKey="언급률" stroke="#C8102E" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>

      <InsightPanel insights={insights} />
    </div>
  );
}
