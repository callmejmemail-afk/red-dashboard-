"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "경영 요약", short: "요약", icon: "📊" },
  { href: "/channel", label: "채널 성과", short: "채널", icon: "📡" },
  { href: "/sns", label: "SNS·콘텐츠", short: "SNS", icon: "📸" },
  { href: "/review", label: "리뷰·AEO", short: "AEO", icon: "⭐" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="bg-surface thick-border border-r border-t-0 border-b-0 border-l-0 w-16 md:w-52 flex flex-col shrink-0">
      <ul className="flex flex-col gap-1 p-2 mt-2">
        {TABS.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={`flex items-center gap-3 px-3 py-3 font-heading font-bold text-sm uppercase tracking-wide transition-colors
                  ${active
                    ? "bg-brand-red text-white neo-shadow"
                    : "text-brand-black hover:bg-accent-yellow hover:text-brand-black"
                  }`}
              >
                <span className="text-lg shrink-0">{tab.icon}</span>
                <span className="hidden md:block">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
