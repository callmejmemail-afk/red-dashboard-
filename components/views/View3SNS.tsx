"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, Cell
} from "recharts";
import KpiCard from "@/components/kpi/KpiCard";
import ChartContainer from "@/components/charts/ChartContainer";
import InsightPanel from "@/components/insights/InsightPanel";
import { formatCount, formatPercent, formatMonth } from "@/lib/formatters";
import { getView3Insights } from "@/lib/insights";
import type { Insight } from "@/types";

const COLORS = ["#C8102E", "#1A1A1A", "#FFCC00", "#0055FF"];

interface View3Data {
  contentTypeClicks: { type: string; avgClicks: number }[];
  monthlyFollower: { month: string; 인스타그램: number; 페이스북: number }[];
  dayReach: { day: string; avgReach: number }[];
  monthlySaves: Record<string, number | string>[];
  types: string[];
  kpi: {
    reelsAvgReach: number;
    imageAvgReach: number;
    reelsShare: number;
    allAvgBookingClicks: number;
    currentSaveRate: number;
    instaTotalPosts: number;
  };
  insightData: {
    reelsAvgReach: number;
    imageAvgReach: number;
    reelsShare: number;
    currentSaveRate: number;
    prev4WeekAvgSaveRate: number;
    sundayReachRatio: number;
  };
}

export default function View3SNS({ data }: { data: View3Data }) {
  const { contentTypeClicks, monthlyFollower, dayReach, monthlySaves, types, kpi, insightData } = data;
  const insights: Insight[] = getView3Insights(insightData);

  const reelRatio = kpi.imageAvgReach > 0 ? (kpi.reelsAvgReach / kpi.imageAvgReach).toFixed(1) : "-";

  return (
    <div className="flex flex-col gap-6">
      {/* KPI 4개 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="인스타 총 포스팅"
          value={`${kpi.instaTotalPosts}건`}
          subLabel="2025년 전체"
        />
        <KpiCard
          label="게시물당 평균 예약 클릭"
          value={kpi.allAvgBookingClicks.toFixed(1)}
          subLabel="클릭 / 게시물"
        />
        <KpiCard
          label="릴스 평균 도달"
          value={formatCount(kpi.reelsAvgReach)}
          subLabel={`이미지 대비 ${reelRatio}배`}
        />
        <KpiCard
          label="저장률 (저장/도달)"
          value={formatPercent(kpi.currentSaveRate)}
          delta={kpi.currentSaveRate < kpi.instaTotalPosts ? undefined : undefined}
          subLabel="최근 1주"
        />
      </div>

      {/* 차트 4개 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="콘텐츠 유형별 평균 예약 클릭">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={contentTypeClicks} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="type" tick={{ fontSize: 12 }} width={60} />
              <Tooltip formatter={(v) => `${Number(v).toFixed(1)}클릭`} />
              <Bar dataKey="avgClicks" name="평균 예약 클릭" radius={0}>
                {contentTypeClicks.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? "#C8102E" : "#1A1A1A"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="월별 총 도달 추이 (인스타 / 페이스북)">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyFollower} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => formatCount(v)} tick={{ fontSize: 11 }} width={50} />
              <Tooltip formatter={(v) => formatCount(Number(v))} labelFormatter={(l) => formatMonth(String(l))} />
              <Legend />
              <Line type="monotone" dataKey="인스타그램" stroke="#C8102E" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="페이스북" stroke="#0055FF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="요일별 평균 도달률">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dayReach} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" tick={{ fontSize: 13 }} />
              <YAxis tickFormatter={(v) => formatCount(v)} tick={{ fontSize: 11 }} width={50} />
              <Tooltip formatter={(v) => formatCount(Number(v))} />
              <Bar dataKey="avgReach" name="평균 도달" radius={0}>
                {dayReach.map((d, i) => (
                  <Cell key={i} fill={d.day === "일" ? "#DC2626" : d.day === "토" ? "#FFCC00" : "#1A1A1A"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="월별 콘텐츠 유형별 저장수">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlySaves} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={40} />
              <Tooltip labelFormatter={(l) => formatMonth(String(l))} />
              <Legend />
              {types.map((t, i) => (
                <Bar key={t} dataKey={t} stackId="a" fill={COLORS[i % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      <InsightPanel insights={insights} />
    </div>
  );
}
