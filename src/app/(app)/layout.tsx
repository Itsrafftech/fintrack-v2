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
      <div className="flex min-h-screen flex-col md:ml-52">
        <Header />
        <main className="flex-1 px-4 py-6 pb-16 md:px-6 md:pb-6">{children}</main>
      </div>
    </>
  );
}
