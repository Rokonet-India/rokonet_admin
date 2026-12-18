"use client";

import { logoutUser } from "@/services/authApi";
import { clearAuthSession, isAuthenticated } from "@/services/authSession";
import { useRouter } from "next/navigation";
import React, { useEffect, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // false during SSR/hydration, true on the client (localStorage is client-only)
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const isReady = isClient && isAuthenticated();

  useEffect(() => {
    if (!isClient || isReady) return;
    // No local profile: drop the httpOnly session cookies too, otherwise the
    // middleware would bounce /signin straight back here.
    clearAuthSession();
    void logoutUser()
      .catch(() => undefined)
      .finally(() => router.replace("/signin"));
  }, [isClient, isReady, router]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xs text-slate-400">Loading…</div>
    );
  }

  return <>{children}</>;
}
