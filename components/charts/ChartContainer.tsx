interface ChartContainerProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function ChartContainer({ title, children, className = "" }: ChartContainerProps) {
  return (
    <div className={`bg-surface thick-border neo-shadow p-5 flex flex-col gap-3 ${className}`}>
      <h3 className="font-heading font-bold text-sm uppercase tracking-widest text-brand-black border-b-2 border-outline pb-2">
        {title}
      </h3>
      <div className="flex-1">{children}</div>
    </div>
  );
}
