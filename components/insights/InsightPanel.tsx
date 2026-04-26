import type { Insight } from "@/types";

const CONFIG = {
  anomaly: { icon: "⚡", label: "이상 탐지", bg: "bg-[#FFF7F7]", border: "border-brand-red" },
  opportunity: { icon: "📈", label: "기회 발견", bg: "bg-[#F0FFF4]", border: "border-success" },
  warning: { icon: "⚠️", label: "추세 경고", bg: "bg-[#FFFBEB]", border: "border-warning" },
};

interface InsightPanelProps {
  insights: Insight[];
}

export default function InsightPanel({ insights }: InsightPanelProps) {
  if (insights.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-heading font-bold text-xs uppercase tracking-widest text-muted">
        AI 인사이트
      </h3>
      <div className="flex flex-col gap-2">
        {insights.map((insight, i) => {
          const c = CONFIG[insight.type];
          return (
            <div
              key={i}
              className={`${c.bg} border-l-4 ${c.border} border-r border-t border-b border-outline/20 px-4 py-3 flex gap-3 items-start`}
            >
              <span className="text-base shrink-0 mt-0.5">{c.icon}</span>
              <div>
                <span className="font-heading font-bold text-xs uppercase tracking-widest text-muted block mb-0.5">
                  {c.label}
                </span>
                <p className="text-sm font-sans text-brand-black">{insight.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
