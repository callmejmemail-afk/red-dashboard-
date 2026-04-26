interface HeaderProps {
  dataDate?: string;
}

export default function Header({ dataDate }: HeaderProps) {
  const dateLabel = dataDate ?? new Date().toISOString().slice(0, 10);

  return (
    <header className="bg-brand-black text-white flex items-center justify-between px-6 py-3 sticky top-0 z-50 border-b-4 border-brand-red">
      <div className="flex items-center gap-3">
        <span className="text-brand-red font-heading font-bold text-xl tracking-tight">
          HOLMES RED
        </span>
        <span className="text-white/40 text-sm font-heading uppercase tracking-widest">
          명동
        </span>
      </div>
      <span className="text-white/60 text-xs font-sans">
        데이터 기준: {dateLabel}
      </span>
    </header>
  );
}
