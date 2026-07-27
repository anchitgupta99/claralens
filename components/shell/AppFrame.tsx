"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/shell/Sidebar";
import { Header } from "@/components/shell/Header";

/**
 * Chooses the chrome for a route. The docs site (`/docs`) is a standalone
 * surface with its own header + sidebar (see components/docs), so it opts out
 * of the app shell entirely; every other route gets the sidebar + header.
 */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const AUTH_PREFIXES = ["/signin", "/platform", "/invite", "/forgot", "/reset"];
  const bare =
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    AUTH_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (bare) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-shell">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 bg-wash">
          <div className="mx-auto w-full max-w-[1400px] px-6 pb-12 pt-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
