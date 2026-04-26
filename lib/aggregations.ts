import {
  getChannelPerformance,
  getReservation,
  getSnsContent,
  getReview,
  getAeoTracking,
} from "@/lib/data";

export interface Filters {
  from?: string;
  to?: string;
  channel?: string;
  platform?: string;
}

export const PERIOD_PRESETS: Record<string, { from: string; to: string }> = {
  "2025 전체": { from: "2025-01-01", to: "2025-12-31" },
  "1분기": { from: "2025-01-01", to: "2025-03-31" },
  "2분기": { from: "2025-04-01", to: "2025-06-30" },
  "3분기": { from: "2025-07-01", to: "2025-09-30" },
  "4분기": { from: "2025-10-01", to: "2025-12-31" },
};

export function parseFilters(sp: { period?: string; channel?: string; platform?: string }): Filters {
  const period = sp.period ?? "2025 전체";
  const preset = PERIOD_PRESETS[period] ?? PERIOD_PRESETS["2025 전체"];
  return {
    from: preset.from,
    to: preset.to,
    channel: sp.channel && sp.channel !== "전체" ? sp.channel : undefined,
    platform: sp.platform && sp.platform !== "전체" ? sp.platform : undefined,
  };
}

function inRange(date: string, from?: string, to?: string): boolean {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

function getPrevMonth(month: string): string {
  if (!month) return "";
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// ── View 1 ────────────────────────────────────────────────────────

export function aggregateView1(f: Filters) {
  const cpAll = getChannelPerformance();
  const resAll = getReservation();

  const cp = cpAll.filter(
    (r) =>
      inRange(r.date, f.from, f.to) &&
      (!f.channel || r.channel === f.channel)
  );
  const res = resAll.filter(
    (r) =>
      inRange(r.date, f.from, f.to) &&
      (!f.platform || r.platform === f.platform)
  );

  const allDates = cp.map((r) => r.date).sort();
  const latestMonth = allDates.at(-1)?.slice(0, 7) ?? "";
  const prevMonth = getPrevMonth(latestMonth);

  const thisMonthCP = cp.filter((r) => r.date.startsWith(latestMonth));
  const prevMonthCP = cp.filter((r) => r.date.startsWith(prevMonth));

  const sum = <T,>(arr: T[], key: keyof T) =>
    arr.reduce((s, r) => s + ((r[key] as unknown as number) ?? 0), 0);

  const revenue = sum(thisMonthCP, "revenue");
  const prevRevenue = sum(prevMonthCP, "revenue");
  const adSpend = sum(thisMonthCP, "ad_spend");
  const prevAdSpend = sum(prevMonthCP, "ad_spend");
  const conversions = sum(thisMonthCP, "conversions");
  const prevConversions = sum(prevMonthCP, "conversions");

  const roas = adSpend > 0 ? revenue / adSpend : 0;
  const prevRoas = prevAdSpend > 0 ? prevRevenue / prevAdSpend : 0;

  const thisMonthRes = res.filter((r) => r.date.startsWith(latestMonth));
  const prevMonthRes = res.filter((r) => r.date.startsWith(prevMonth));
  const occupancy = thisMonthRes.length
    ? sum(thisMonthRes, "occupancy_rate") / thisMonthRes.length
    : 0;
  const prevOccupancy = prevMonthRes.length
    ? sum(prevMonthRes, "occupancy_rate") / prevMonthRes.length
    : 0;

  const monthlyMap = new Map<string, { adSpend: number; revenue: number; conversions: number }>();
  for (const r of cp) {
    const m = r.date.slice(0, 7);
    if (!monthlyMap.has(m)) monthlyMap.set(m, { adSpend: 0, revenue: 0, conversions: 0 });
    const cur = monthlyMap.get(m)!;
    cur.adSpend += r.ad_spend;
    cur.revenue += r.revenue;
    cur.conversions += r.conversions;
  }
  const monthly = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, d]) => ({
      month,
      adSpend: d.adSpend,
      revenue: d.revenue,
      roas: d.adSpend > 0 ? d.revenue / d.adSpend : 0,
      conversions: d.conversions,
    }));

  const channelMap = new Map<string, { spend: number; rev: number }>();
  for (const r of cp) {
    if (!channelMap.has(r.channel)) channelMap.set(r.channel, { spend: 0, rev: 0 });
    const c = channelMap.get(r.channel)!;
    c.spend += r.ad_spend;
    c.rev += r.revenue;
  }
  const channelRoas = Array.from(channelMap.entries())
    .map(([channel, d]) => ({ channel, roas: d.spend > 0 ? d.rev / d.spend : 0 }))
    .sort((a, b) => b.roas - a.roas);

  const resPlatformMap = new Map<string, Map<string, number>>();
  for (const r of res) {
    const m = r.date.slice(0, 7);
    if (!resPlatformMap.has(m)) resPlatformMap.set(m, new Map());
    const pm = resPlatformMap.get(m)!;
    pm.set(r.platform, (pm.get(r.platform) ?? 0) + r.revenue);
  }
  const platforms = [...new Set(res.map((r) => r.platform))];
  const monthlyReservation = Array.from(resPlatformMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, pm]) => {
      const obj: Record<string, number | string> = { month };
      for (const p of platforms) obj[p] = pm.get(p) ?? 0;
      return obj;
    });

  const totalResRevenue = sum(res, "revenue");
  const directRevenue = res
    .filter((r) => r.platform === "자사직접예약")
    .reduce((s, r) => s + r.revenue, 0);
  const directBookingShare = totalResRevenue > 0 ? directRevenue / totalResRevenue : 0;

  const recentMonths = monthly.slice(-3);

  return {
    kpi: { revenue, prevRevenue, adSpend, prevAdSpend, roas, prevRoas, conversions, prevConversions, occupancy, prevOccupancy },
    monthly,
    channelRoas,
    monthlyReservation,
    platforms,
    latestMonth,
    insightData: {
      monthlyRoas: monthly.map((m) => ({ month: m.month, roas: m.roas })),
      directBookingShare,
      recentMonths: recentMonths.map((m) => ({ month: m.month, adSpend: m.adSpend, conversions: m.conversions })),
    },
  };
}

// ── View 2 ────────────────────────────────────────────────────────

export function aggregateView2(f: Filters) {
  const cpAll = getChannelPerformance();
  const cp = cpAll.filter(
    (r) =>
      inRange(r.date, f.from, f.to) &&
      (!f.channel || r.channel === f.channel)
  );

  const channelMap = new Map<string, { spend: number; rev: number; clicks: number; conversions: number; impressions: number }>();
  for (const r of cp) {
    if (!channelMap.has(r.channel)) channelMap.set(r.channel, { spend: 0, rev: 0, clicks: 0, conversions: 0, impressions: 0 });
    const c = channelMap.get(r.channel)!;
    c.spend += r.ad_spend;
    c.rev += r.revenue;
    c.clicks += r.clicks;
    c.conversions += r.conversions;
    c.impressions += r.impressions;
  }
  const channels = Array.from(channelMap.entries()).map(([channel, d]) => ({
    channel,
    adSpend: d.spend,
    revenue: d.rev,
    conversions: d.conversions,
    roas: d.spend > 0 ? d.rev / d.spend : 0,
    conversionRate: d.clicks > 0 ? d.conversions / d.clicks : 0,
    cpc: d.clicks > 0 ? d.spend / d.clicks : 0,
    budgetShare: 0,
  }));

  const totalSpend = channels.reduce((s, c) => s + c.adSpend, 0);
  channels.forEach((c) => { c.budgetShare = totalSpend > 0 ? c.adSpend / totalSpend : 0; });

  const top4 = channels.sort((a, b) => b.adSpend - a.adSpend).slice(0, 4).map((c) => c.channel);
  const monthlyConvMap = new Map<string, Map<string, { clicks: number; conversions: number }>>();
  for (const r of cp) {
    if (!top4.includes(r.channel)) continue;
    const m = r.date.slice(0, 7);
    if (!monthlyConvMap.has(m)) monthlyConvMap.set(m, new Map());
    const mm = monthlyConvMap.get(m)!;
    if (!mm.has(r.channel)) mm.set(r.channel, { clicks: 0, conversions: 0 });
    const c = mm.get(r.channel)!;
    c.clicks += r.clicks;
    c.conversions += r.conversions;
  }
  const monthlyConvRate = Array.from(monthlyConvMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, mm]) => {
      const obj: Record<string, number | string> = { month };
      for (const ch of top4) {
        const d = mm.get(ch);
        obj[ch] = d && d.clicks > 0 ? (d.conversions / d.clicks) * 100 : 0;
      }
      return obj;
    });

  const scatter = channels.map((c) => ({ channel: c.channel, adSpend: c.adSpend, roas: c.roas, conversions: c.conversions }));

  const allMonths = [...new Set(cp.map((r) => r.date.slice(0, 7)))].sort();
  const lastMonth = allMonths.at(-1) ?? "";
  const prevMonth = allMonths.at(-2) ?? "";

  const channelCpcDelta = channels.map((c) => {
    const thisM = cp.filter((r) => r.channel === c.channel && r.date.startsWith(lastMonth));
    const prevM = cp.filter((r) => r.channel === c.channel && r.date.startsWith(prevMonth));
    const thisCpc = thisM.reduce((s, r) => s + r.clicks, 0) > 0
      ? thisM.reduce((s, r) => s + r.ad_spend, 0) / thisM.reduce((s, r) => s + r.clicks, 0) : 0;
    const prevCpc = prevM.reduce((s, r) => s + r.clicks, 0) > 0
      ? prevM.reduce((s, r) => s + r.ad_spend, 0) / prevM.reduce((s, r) => s + r.clicks, 0) : 0;
    return { channel: c.channel, cpcDelta: prevCpc > 0 ? (thisCpc - prevCpc) / prevCpc : 0 };
  });

  const recent3 = allMonths.slice(-3);
  const channelConvTrend = channels.map((c) => ({
    channel: c.channel,
    conversionRate: c.conversionRate,
    budgetShare: c.budgetShare,
    cpcDelta: channelCpcDelta.find((d) => d.channel === c.channel)?.cpcDelta ?? 0,
    conversions: recent3.map((m) =>
      cp.filter((r) => r.channel === c.channel && r.date.startsWith(m)).reduce((s, r) => s + r.conversions, 0)
    ),
  }));

  const avgConvRate = channels.reduce((s, c) => s + c.conversionRate, 0) / (channels.length || 1);
  const sorted = [...channels].sort((a, b) => b.roas - a.roas);
  const top3SpendShare = [...channels].sort((a, b) => b.adSpend - a.adSpend).slice(0, 3)
    .reduce((s, c) => s + c.budgetShare, 0);

  return {
    channels: channels.sort((a, b) => b.roas - a.roas),
    top4Channels: top4,
    monthlyConvRate,
    scatter,
    kpi: {
      topRoasChannel: sorted[0]?.channel ?? "-",
      topRoas: sorted[0]?.roas ?? 0,
      bottomRoasChannel: sorted.at(-1)?.channel ?? "-",
      bottomRoas: sorted.at(-1)?.roas ?? 0,
      avgConvRate,
      top3SpendShare,
    },
    insightData: channelConvTrend,
  };
}

// ── View 3 ────────────────────────────────────────────────────────

export function aggregateView3(f: Filters) {
  const snsAll = getSnsContent();
  const sns = snsAll.filter((r) => inRange(r.date, f.from, f.to));

  const allMonths = [...new Set(sns.map((r) => r.date.slice(0, 7)))].sort();

  const typeMap = new Map<string, { clicks: number; count: number }>();
  for (const r of sns) {
    if (!typeMap.has(r.content_type)) typeMap.set(r.content_type, { clicks: 0, count: 0 });
    const t = typeMap.get(r.content_type)!;
    t.clicks += r.booking_clicks;
    t.count++;
  }
  const contentTypeClicks = Array.from(typeMap.entries())
    .map(([type, d]) => ({ type, avgClicks: d.count > 0 ? d.clicks / d.count : 0 }))
    .sort((a, b) => b.avgClicks - a.avgClicks);

  const monthlyFollower = allMonths.map((m) => {
    const insta = sns.filter((r) => r.date.startsWith(m) && r.platform === "인스타그램")
      .reduce((s, r) => s + r.reach, 0);
    const fb = sns.filter((r) => r.date.startsWith(m) && r.platform === "페이스북")
      .reduce((s, r) => s + r.reach, 0);
    return { month: m, 인스타그램: insta, 페이스북: fb };
  });

  const dayMap = new Array(7).fill(null).map(() => ({ reach: 0, count: 0 }));
  for (const r of sns) {
    const day = new Date(r.date).getDay();
    dayMap[day].reach += r.reach;
    dayMap[day].count++;
  }
  const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
  const dayReach = dayMap.map((d, i) => ({
    day: DAY_LABELS[i],
    avgReach: d.count > 0 ? d.reach / d.count : 0,
  }));

  const types = [...new Set(sns.map((r) => r.content_type))];
  const monthlySaves = allMonths.map((m) => {
    const obj: Record<string, number | string> = { month: m };
    for (const t of types) {
      obj[t] = sns.filter((r) => r.date.startsWith(m) && r.content_type === t)
        .reduce((s, r) => s + r.saves, 0);
    }
    return obj;
  });

  const reels = sns.filter((r) => r.content_type === "릴스");
  const images = sns.filter((r) => r.content_type === "이미지");
  const reelsAvgReach = reels.length > 0 ? reels.reduce((s, r) => s + r.reach, 0) / reels.length : 0;
  const imageAvgReach = images.length > 0 ? images.reduce((s, r) => s + r.reach, 0) / images.length : 0;
  const reelsShare = sns.length > 0 ? reels.length / sns.length : 0;
  const allAvgBookingClicks = sns.length > 0 ? sns.reduce((s, r) => s + r.booking_clicks, 0) / sns.length : 0;

  const allDates = sns.map((r) => r.date).sort();
  const lastDate = allDates.at(-1) ?? "";
  const lastWeekStart = new Date(lastDate);
  lastWeekStart.setDate(lastWeekStart.getDate() - 6);
  const prev4WeekStart = new Date(lastDate);
  prev4WeekStart.setDate(prev4WeekStart.getDate() - 34);

  const lastWeekData = sns.filter((r) => r.date >= lastWeekStart.toISOString().slice(0, 10));
  const prev4WeekData = sns.filter((r) => r.date >= prev4WeekStart.toISOString().slice(0, 10) && r.date < lastWeekStart.toISOString().slice(0, 10));

  const calcSaveRate = (arr: typeof sns) => {
    const totalReach = arr.reduce((s, r) => s + r.reach, 0);
    const totalSaves = arr.reduce((s, r) => s + r.saves, 0);
    return totalReach > 0 ? totalSaves / totalReach : 0;
  };

  const currentSaveRate = calcSaveRate(lastWeekData);
  const prev4WeekAvgSaveRate = calcSaveRate(prev4WeekData);

  const sundayData = sns.filter((r) => new Date(r.date).getDay() === 0);
  const sundayAvg = sundayData.length > 0 ? sundayData.reduce((s, r) => s + r.reach, 0) / sundayData.length : 0;
  const overallAvg = sns.length > 0 ? sns.reduce((s, r) => s + r.reach, 0) / sns.length : 0;
  const sundayReachRatio = overallAvg > 0 ? sundayAvg / overallAvg : 1;

  return {
    contentTypeClicks,
    monthlyFollower,
    dayReach,
    monthlySaves,
    types,
    kpi: {
      reelsAvgReach,
      imageAvgReach,
      reelsShare,
      allAvgBookingClicks,
      currentSaveRate,
      instaTotalPosts: sns.filter((r) => r.platform === "인스타그램").length,
    },
    insightData: { reelsAvgReach, imageAvgReach, reelsShare, currentSaveRate, prev4WeekAvgSaveRate, sundayReachRatio },
  };
}

// ── View 4 ────────────────────────────────────────────────────────

export function aggregateView4(f: Filters) {
  const rvAll = getReview();
  const aeoAll = getAeoTracking();

  const rv = rvAll.filter(
    (r) =>
      inRange(r.date, f.from, f.to) &&
      (!f.platform || r.platform === f.platform)
  );
  const aeo = aeoAll.filter((r) => inRange(r.week, f.from, f.to));

  const allMonths = [...new Set(rv.map((r) => r.date.slice(0, 7)))].sort();
  const platforms = [...new Set(rv.map((r) => r.platform))];
  const engines = [...new Set(aeo.map((r) => r.ai_engine))];
  const queries = [...new Set(aeo.map((r) => r.query))];

  const monthlyRating = allMonths.map((m) => {
    const obj: Record<string, number | string> = { month: m };
    for (const p of platforms) {
      const rows = rv.filter((r) => r.date.startsWith(m) && r.platform === p);
      obj[p] = rows.length > 0 ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;
    }
    return obj;
  });

  const keywordMap = new Map<string, number>();
  for (const r of rv) {
    for (const kw of r.keywords ?? []) {
      keywordMap.set(kw, (keywordMap.get(kw) ?? 0) + 1);
    }
  }
  const topKeywords = Array.from(keywordMap.entries())
    .sort(([, a], [, b]) => b - a)
    .slice(0, 12)
    .map(([keyword, count]) => ({ keyword, count }));

  const heatmap = queries.map((q) => {
    const obj: Record<string, number | string> = { query: q };
    for (const e of engines) {
      const rows = aeo.filter((r) => r.query === q && r.ai_engine === e);
      obj[e] = rows.length > 0 ? rows.filter((r) => r.mentioned).length / rows.length : 0;
    }
    return obj;
  });

  const allWeeks = [...new Set(aeo.map((r) => r.week))].sort();
  const weeklyMention = allWeeks.map((w) => {
    const rows = aeo.filter((r) => r.week === w);
    return { week: w, 언급률: rows.length > 0 ? rows.filter((r) => r.mentioned).length / rows.length : 0 };
  });

  const latestMonth = allMonths.at(-1) ?? "";
  const prevMonth = getPrevMonth(latestMonth);
  const thisMonthRv = rv.filter((r) => r.date.startsWith(latestMonth));
  const prevMonthRv = rv.filter((r) => r.date.startsWith(prevMonth));

  const avgRating = rv.length > 0 ? rv.reduce((s, r) => s + r.rating, 0) / rv.length : 0;
  const platformAvgRatings = platforms.map((p) => {
    const rows = rv.filter((r) => r.platform === p);
    return { platform: p, avg: rows.length > 0 ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0 };
  });
  const lowestPlatform = platformAvgRatings.sort((a, b) => a.avg - b.avg)[0];

  const lastWeekAeo = aeo.filter((r) => r.week === allWeeks.at(-1));
  const aeoMentionRate = lastWeekAeo.length > 0 ? lastWeekAeo.filter((r) => r.mentioned).length / lastWeekAeo.length : 0;
  const aeoPositiveRate = lastWeekAeo.filter((r) => r.mentioned).length > 0
    ? lastWeekAeo.filter((r) => r.context_tone === "positive").length / lastWeekAeo.filter((r) => r.mentioned).length : 0;

  const platformRatingDelta = platforms.map((p) => {
    const thisRows = thisMonthRv.filter((r) => r.platform === p);
    const prevRows = prevMonthRv.filter((r) => r.platform === p);
    const thisAvg = thisRows.length > 0 ? thisRows.reduce((s, r) => s + r.rating, 0) / thisRows.length : 0;
    const prevAvg = prevRows.length > 0 ? prevRows.reduce((s, r) => s + r.rating, 0) / prevRows.length : 0;
    return { platform: p, delta: thisAvg - prevAvg };
  });

  const aeoGaps = queries.flatMap((q) =>
    engines
      .filter((e) => {
        const rows = aeo.filter((r) => r.query === q && r.ai_engine === e);
        const mentioned = rows.some((r) => r.mentioned);
        const competitorMentioned = rows.some((r) => (r.competitor_mentioned ?? []).length > 0);
        return !mentioned && competitorMentioned;
      })
      .map((e) => ({ query: q, engine: e }))
  );

  const lowReviewPlatforms = platforms.map((p) => {
    const months3 = allMonths.slice(-3);
    const avg = months3.reduce((s, m) => s + rv.filter((r) => r.date.startsWith(m) && r.platform === p).length, 0) / 3;
    return { platform: p, monthlyAvg: avg };
  });

  return {
    monthlyRating,
    topKeywords,
    heatmap,
    weeklyMention,
    platforms,
    engines,
    queries,
    kpi: { avgRating, lowestPlatform: lowestPlatform?.platform ?? "-", lowestRating: lowestPlatform?.avg ?? 0,
      thisMonthReviews: thisMonthRv.length, prevMonthReviews: prevMonthRv.length,
      aeoMentionRate, aeoPositiveRate },
    insightData: { platformRatingDelta, aeoGaps, lowReviewPlatforms },
  };
}
