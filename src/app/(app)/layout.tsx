import type { ReactNode } from "react";
import { requireSession } from "@/lib/auth";
import { BottomNav } from "@/components/bottom-nav";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireSession();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-24 sm:border-x sm:border-border">
      {children}
      <BottomNav />
    </div>
  );
}
