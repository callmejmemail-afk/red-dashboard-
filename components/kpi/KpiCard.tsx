import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaDirection?: "up" | "down" | "neutral";
  deltaPositiveIsGood?: boolean;
  subLabel?: string;
  estimated?: boolean;
}

export default function KpiCard({
  label,
  value,
  delta,
  deltaDirection = "neutral",
  deltaPositiveIsGood = true,
  subLabel,
  estimated = false,
}: KpiCardProps) {
  const isGood =
    deltaDirection === "neutral"
      ? null
      : deltaPositiveIsGood
      ? deltaDirection === "up"
      : deltaDirection === "down";

  const deltaColor =
    isGood === null
      ? "text-muted"
      : isGood
      ? "text-success"
      : "text-danger";

  const DeltaIcon =
    deltaDirection === "up"
      ? TrendingUp
      : deltaDirection === "down"
      ? TrendingDown
      : Minus;

  return (
    <div className="bg-surface thick-border border-t-4 border-t-brand-red neo-shadow px-5 py-4 flex flex-col gap-2 min-h-[120px]">
      <p className="font-heading font-bold text-[11px] uppercase tracking-widest text-muted leading-tight">
        {label}
      </p>
      <p className="font-heading font-bold text-2xl md:text-3xl text-brand-black leading-tight break-keep">
        {estimated && <span className="text-muted text-lg mr-0.5">~</span>}
        {value}
      </p>
      {delta && (
        <div className={`flex items-center gap-1 text-sm font-bold ${deltaColor}`}>
          <DeltaIcon size={14} />
          <span>{delta}</span>
          {subLabel && <span className="text-muted font-normal">{subLabel}</span>}
        </div>
      )}
      {!delta && subLabel && (
        <p className="text-xs text-muted">{subLabel}</p>
      )}
    </div>
  );
}
