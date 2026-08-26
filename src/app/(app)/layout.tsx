import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  // Defense in depth: middleware already redirects unauthenticated requests
  // away from this group, but Server Components should never trust that
  // alone (e.g. this layout could end up reused by a route middleware
  // doesn't cover).
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <>
      <Sidebar user={session.user} />
      <div className="ml-52 flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 px-6 py-6">{children}</main>
      </div>
    </>
  );
}
