"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";

const CHANNELS = ["전체", "인스타그램", "페이스북", "네이버_스마트플레이스", "네이버_예약", "구글_호텔광고", "카카오_채널", "블로그", "유튜브"];
const PLATFORMS = ["전체", "자사직접예약", "야놀자", "여기어때", "에어비앤비", "부킹닷컴", "익스피디아"];
const PERIODS = [
  { label: "2025 전체", from: "2025-01-01", to: "2025-12-31" },
  { label: "1분기", from: "2025-01-01", to: "2025-03-31" },
  { label: "2분기", from: "2025-04-01", to: "2025-06-30" },
  { label: "3분기", from: "2025-07-01", to: "2025-09-30" },
  { label: "4분기", from: "2025-10-01", to: "2025-12-31" },
];

export default function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(key, value);
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const period = searchParams.get("period") ?? "2025 전체";
  const channel = searchParams.get("channel") ?? "전체";
  const platform = searchParams.get("platform") ?? "전체";

  return (
    <div className="bg-surface thick-border border-t-0 border-l-0 border-r-0 px-4 py-2 flex flex-wrap gap-3 items-center">
      <span className="font-heading font-bold text-xs uppercase tracking-widest text-muted">
        필터
      </span>

      <select
        value={period}
        onChange={(e) => update("period", e.target.value)}
        className="text-sm font-sans border-2 border-outline bg-surface px-2 py-1 focus:outline-none focus:border-brand-red"
      >
        {PERIODS.map((p) => (
          <option key={p.label} value={p.label}>{p.label}</option>
        ))}
      </select>

      <select
        value={channel}
        onChange={(e) => update("channel", e.target.value)}
        className="text-sm font-sans border-2 border-outline bg-surface px-2 py-1 focus:outline-none focus:border-brand-red"
      >
        {CHANNELS.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={platform}
        onChange={(e) => update("platform", e.target.value)}
        className="text-sm font-sans border-2 border-outline bg-surface px-2 py-1 focus:outline-none focus:border-brand-red"
      >
        {PLATFORMS.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
    </div>
  );
}
