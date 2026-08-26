"use client";

import { usePathname } from "next/navigation";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Ringkasan keuangan kamu bulan ini",
  },
  "/transactions": {
    title: "Transactions",
    subtitle: "Semua pemasukan dan pengeluaran",
  },
  "/analytics": {
    title: "Analytics",
    subtitle: "Tren dan komposisi pengeluaran",
  },
  "/savings-goals": {
    title: "Savings Goals",
    subtitle: "Target tabungan yang sedang kamu kejar",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Preferensi akun dan aplikasi",
  },
};

export function Header() {
  const pathname = usePathname();
  const entry =
    Object.entries(PAGE_TITLES).find(([href]) => pathname?.startsWith(href))?.[1] ??
    PAGE_TITLES["/dashboard"];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b border-zinc-100 bg-white/80 px-6 backdrop-blur">
      <div>
        <h1 className="font-poppins text-lg font-semibold text-zinc-900">
          {entry.title}
        </h1>
        <p className="text-xs text-zinc-400">{entry.subtitle}</p>
      </div>
    </header>
  );
}
