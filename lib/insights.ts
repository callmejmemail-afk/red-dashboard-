import type { Insight } from "@/types";

// ── View 1: 경영 요약 ──────────────────────────────────────────────

interface View1Data {
  monthlyRoas: { month: string; roas: number }[];
  directBookingShare: number; // 0~1
  recentMonths: { month: string; adSpend: number; conversions: number }[];
}

export function getView1Insights(data: View1Data): Insight[] {
  const insights: Insight[] = [];

  // ROAS가 2개월 연속 목표(3.5) 하회
  const recent = data.monthlyRoas.slice(-2);
  if (recent.length === 2 && recent.every((m) => m.roas < 3.5)) {
    insights.push({
      type: "anomaly",
      message: `ROAS가 2개월 연속 목표(3.5) 하회 중 (현재 ${recent[recent.length - 1].roas.toFixed(1)})`,
    });
  }

  // 직접예약 비중 15% 미만
  if (data.directBookingShare < 0.15) {
    insights.push({
      type: "opportunity",
      message: `직접 예약 비중 ${(data.directBookingShare * 100).toFixed(0)}%로 최저 — 마진이 가장 높은 채널`,
    });
  }

  // 광고비 증가 & 전환수 횡보 (최근 3개월)
  if (data.recentMonths.length === 3) {
    const [m1, m2, m3] = data.recentMonths;
    const spendUp = m3.adSpend > m1.adSpend * 1.05;
    const convFlat =
      Math.abs(m3.conversions - m1.conversions) / (m1.conversions || 1) < 0.05;
    if (spendUp && convFlat) {
      insights.push({
        type: "warning",
        message: "총 광고비는 증가 중이나 전환수는 횡보 (최근 3개월)",
      });
    }
  }

  return insights.slice(0, 3);
}

// ── View 2: 채널 성과 ──────────────────────────────────────────────

interface ChannelData {
  channel: string;
  conversionRate: number;
  budgetShare: number; // 0~1
  cpcDelta: number; // 전월 대비 CPC 변화율 (0~1 = 0~100%)
  conversions: number[];  // 최근 3개월
}

export function getView2Insights(channels: ChannelData[]): Insight[] {
  const insights: Insight[] = [];
  const avgConvRate =
    channels.reduce((s, c) => s + c.conversionRate, 0) / (channels.length || 1);

  // 전환율 > 평균 2배 & 예산 비중 10% 미만
  const hidden = channels.find(
    (c) => c.conversionRate > avgConvRate * 2 && c.budgetShare < 0.1
  );
  if (hidden) {
    insights.push({
      type: "opportunity",
      message: `${hidden.channel} 전환율 ${(hidden.conversionRate * 100).toFixed(1)}% — 전체 평균의 2배이나 예산 비중 ${(hidden.budgetShare * 100).toFixed(0)}%`,
    });
  }

  // CPC 전월 대비 +30% 이상
  const spiked = channels.find((c) => c.cpcDelta > 0.3);
  if (spiked) {
    insights.push({
      type: "anomaly",
      message: `${spiked.channel} CPC 전월 대비 +${(spiked.cpcDelta * 100).toFixed(0)}% 급등`,
    });
  }

  // 전환수 3개월 연속 하락
  const declining = channels.find(
    (c) =>
      c.conversions.length === 3 &&
      c.conversions[0] > c.conversions[1] &&
      c.conversions[1] > c.conversions[2]
  );
  if (declining) {
    insights.push({
      type: "warning",
      message: `${declining.channel} 전환수 3개월 연속 하락 (${declining.conversions.join("→")}건)`,
    });
  }

  return insights.slice(0, 3);
}

// ── View 3: SNS·콘텐츠 ────────────────────────────────────────────

interface SNSData {
  reelsAvgReach: number;
  imageAvgReach: number;
  reelsShare: number; // 전체 포스팅 중 릴스 비중
  currentSaveRate: number; // 이번 주 저장률
  prev4WeekAvgSaveRate: number; // 4주 평균 저장률
  sundayReachRatio: number; // 일요일 도달률 / 전체 평균
}

export function getView3Insights(data: SNSData): Insight[] {
  const insights: Insight[] = [];

  if (data.reelsAvgReach > data.imageAvgReach * 2.5 && data.reelsShare < 0.3) {
    const ratio = (data.reelsAvgReach / data.imageAvgReach).toFixed(1);
    insights.push({
      type: "opportunity",
      message: `릴스 평균 도달 이미지 대비 ${ratio}배 — 비중은 ${(data.reelsShare * 100).toFixed(0)}%에 불과`,
    });
  }

  if (data.currentSaveRate < data.prev4WeekAvgSaveRate * 0.5) {
    insights.push({
      type: "anomaly",
      message: `이번 주 저장률 ${(data.currentSaveRate * 100).toFixed(1)}% → 이전 4주 평균 ${(data.prev4WeekAvgSaveRate * 100).toFixed(1)}% 대비 급락`,
    });
  }

  if (data.sundayReachRatio < 0.7) {
    insights.push({
      type: "warning",
      message: `일요일 게시물 도달률 평균 대비 -${((1 - data.sundayReachRatio) * 100).toFixed(0)}% — 게시 요일 조정 검토`,
    });
  }

  return insights.slice(0, 3);
}

// ── View 4: 리뷰·AEO ──────────────────────────────────────────────

interface ReviewAEOData {
  platformRatingDelta: { platform: string; delta: number }[]; // 전월 대비 평점 변화
  aeoGaps: { query: string; engine: string }[]; // 미노출 & 경쟁사 언급
  lowReviewPlatforms: { platform: string; monthlyAvg: number }[]; // 월 리뷰 < 5건
}

export function getView4Insights(data: ReviewAEOData): Insight[] {
  const insights: Insight[] = [];

  const dropped = data.platformRatingDelta.find((p) => p.delta <= -0.3);
  if (dropped) {
    insights.push({
      type: "anomaly",
      message: `${dropped.platform} 평점 전월 대비 ${dropped.delta.toFixed(1)} 하락`,
    });
  }

  if (data.aeoGaps.length > 0) {
    const { query, engine } = data.aeoGaps[0];
    insights.push({
      type: "opportunity",
      message: `'${query}' 쿼리 ${engine} 미노출 — 경쟁사는 언급됨`,
    });
  }

  const low = data.lowReviewPlatforms.find((p) => p.monthlyAvg < 5);
  if (low) {
    insights.push({
      type: "warning",
      message: `${low.platform} 월 평균 ${low.monthlyAvg.toFixed(0)}건 이하 — 플랫폼 관리 필요`,
    });
  }

  return insights.slice(0, 3);
}
