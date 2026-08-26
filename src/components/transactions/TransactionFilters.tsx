"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Category } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export function TransactionFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const month = searchParams.get("month") ?? "";
  const category = searchParams.get("category") ?? "all";
  const type = searchParams.get("type") ?? "all";

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        type="month"
        value={month}
        onChange={(e) => updateParam("month", e.target.value)}
        className="w-40"
      />

      <Select
        items={{
          all: "Semua kategori",
          ...Object.fromEntries(categories.map((cat) => [cat.id, cat.name])),
        }}
        value={category}
        onValueChange={(v) => updateParam("category", v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder="Semua kategori" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua kategori</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        items={{ all: "Semua tipe", income: "Pemasukan", expense: "Pengeluaran" }}
        value={type}
        onValueChange={(v) => updateParam("type", v)}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Semua tipe" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua tipe</SelectItem>
          <SelectItem value="income">Pemasukan</SelectItem>
          <SelectItem value="expense">Pengeluaran</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
