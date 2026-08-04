"use client";

import {
  clearAuthSession,
  isAuthenticated,
  syncAuthCookie,
} from "@/services/authSession";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      syncAuthCookie();
      setIsReady(true);
      return;
    }

    // Clear any stale session data so the API client doesn't attempt
    // a token refresh and then redirect with ?reason=session_expired
    clearAuthSession();
    router.replace("/signin");
  }, [router]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-500" />
      </div>
    );
  }

  return <>{children}</>;
}
