export interface ChannelPerformance {
  id: string;
  date: string;
  channel: string;
  ad_spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}

export interface SNSContent {
  id: string;
  date: string;
  platform: string;
  content_type: string;
  reach: number;
  likes: number;
  saves: number;
  comments: number;
  booking_clicks: number;
}

export interface Reservation {
  id: string;
  date: string;
  platform: string;
  reservations: number;
  revenue: number;
  avg_price: number;
  occupancy_rate: number;
}

export interface Review {
  id: string;
  date: string;
  platform: string;
  rating: number;
  review_text: string | null;
  keywords: string[] | null;
}

export interface AEOTracking {
  id: string;
  week: string;
  query: string;
  ai_engine: string;
  mentioned: boolean;
  context_tone: "positive" | "neutral" | "negative" | null;
  rank_in_answer: number | null;
  competitor_mentioned: string[] | null;
}

export type InsightType = "anomaly" | "opportunity" | "warning";

export interface Insight {
  type: InsightType;
  message: string;
}
