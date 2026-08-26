"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Menu, Settings, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-100 bg-white/80 px-4 backdrop-blur md:px-6">
      <div>
        <h1 className="font-poppins text-base font-semibold text-zinc-900 md:text-lg">
          {entry.title}
        </h1>
        {/* Subtitle is desktop-only; mobile keeps the header compact. */}
        <p className="hidden text-xs text-zinc-400 md:block">{entry.subtitle}</p>
      </div>

      {/* Mobile menu: bottom nav only fits 4 items, so Settings + logout
          live here instead. Hidden on desktop, where the sidebar covers both. */}
      <div className="md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link href="/settings" />}>
              <Settings className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
