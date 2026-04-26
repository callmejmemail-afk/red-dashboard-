import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type {
  ChannelPerformance,
  SNSContent,
  Reservation,
  Review,
  AEOTracking,
} from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");

function readCsv<T>(filename: string): T[] {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8").replace(/^﻿/, "");
  const parsed = Papa.parse<Record<string, string>>(raw, {
    header: true,
    skipEmptyLines: true,
  });
  return parsed.data as T[];
}

function toNum(v: string | number | undefined): number {
  if (v === undefined || v === null || v === "") return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function toBool(v: string | boolean | undefined): boolean {
  if (typeof v === "boolean") return v;
  return v === "True" || v === "true" || v === "TRUE" || v === "1";
}

function toStringArray(v: string | undefined): string[] {
  if (!v) return [];
  return v.split(",").map((s) => s.trim()).filter(Boolean);
}

let cache: {
  channelPerformance?: ChannelPerformance[];
  snsContent?: SNSContent[];
  reservation?: Reservation[];
  review?: Review[];
  aeoTracking?: AEOTracking[];
} = {};

export function getChannelPerformance(): ChannelPerformance[] {
  if (!cache.channelPerformance) {
    const rows = readCsv<Record<string, string>>("channel_performance.csv");
    cache.channelPerformance = rows.map((r, i) => ({
      id: String(i),
      date: r.date,
      channel: r.channel,
      ad_spend: toNum(r.ad_spend),
      impressions: toNum(r.impressions),
      clicks: toNum(r.clicks),
      conversions: toNum(r.conversions),
      revenue: toNum(r.revenue),
    }));
  }
  return cache.channelPerformance;
}

export function getSnsContent(): SNSContent[] {
  if (!cache.snsContent) {
    const rows = readCsv<Record<string, string>>("sns_content.csv");
    cache.snsContent = rows.map((r, i) => ({
      id: String(i),
      date: r.date,
      platform: r.platform,
      content_type: r.content_type,
      reach: toNum(r.reach),
      likes: toNum(r.likes),
      saves: toNum(r.saves),
      comments: toNum(r.comments),
      booking_clicks: toNum(r.booking_clicks),
    }));
  }
  return cache.snsContent;
}

export function getReservation(): Reservation[] {
  if (!cache.reservation) {
    const rows = readCsv<Record<string, string>>("reservation.csv");
    cache.reservation = rows.map((r, i) => ({
      id: String(i),
      date: r.date,
      platform: r.platform,
      reservations: toNum(r.reservations),
      revenue: toNum(r.revenue),
      avg_price: toNum(r.avg_price),
      occupancy_rate: toNum(r.occupancy_rate),
    }));
  }
  return cache.reservation;
}

export function getReview(): Review[] {
  if (!cache.review) {
    const rows = readCsv<Record<string, string>>("review.csv");
    cache.review = rows.map((r, i) => ({
      id: String(i),
      date: r.date,
      platform: r.platform,
      rating: toNum(r.rating),
      review_text: r.review_text ?? null,
      keywords: toStringArray(r.keywords),
    }));
  }
  return cache.review;
}

export function getAeoTracking(): AEOTracking[] {
  if (!cache.aeoTracking) {
    const rows = readCsv<Record<string, string>>("aeo_tracking.csv");
    cache.aeoTracking = rows.map((r, i) => ({
      id: String(i),
      week: r.week,
      query: r.query,
      ai_engine: r.ai_engine,
      mentioned: toBool(r.mentioned),
      context_tone: (r.context_tone || null) as AEOTracking["context_tone"],
      rank_in_answer: r.rank_in_answer ? toNum(r.rank_in_answer) : null,
      competitor_mentioned: toStringArray(r.competitor_mentioned),
    }));
  }
  return cache.aeoTracking;
}
