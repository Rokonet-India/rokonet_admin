"use client";

import React, { useEffect, useState } from "react";
import Alert from "@/components/ui/alert/Alert";
import { googleLogin, isAdminOrSuperAdminRole } from "@/services/authApi";
import { isAuthenticated, saveAuthSession } from "@/services/authSession";
import { getGoogleIdToken } from "@/services/googleAuth";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function SignInForm() {
  const router = useRouter();
  const [sessionExpired, setSessionExpired] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isExpired = params.get("reason") === "session_expired";
    setSessionExpired(isExpired);

    if (isExpired) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }

    if (isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const idToken = await getGoogleIdToken();
      if (!idToken) return;

      const response = await googleLogin(idToken);
      if (!isAdminOrSuperAdminRole(response.role)) {
        setError("Only Admin and Super Admin users are allowed to log in.");
        return;
      }

      saveAuthSession({
        loggedIn: true,
        userId: response.id,
        name: response.name,
        role: response.role,
      });
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm px-4">
      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
        <Image
          width={56}
          height={56}
          src="/images/logo/rokonet-icon.png"
          alt="RoKonet"
          priority
          className="mx-auto mb-4 size-14 rounded-2xl bg-white object-contain p-1.5"
        />
        <h1 className="text-xl font-semibold text-white sm:text-2xl">Welcome to RoKonet</h1>
        <p className="mt-1 text-[13px] text-slate-300">Admin console · sign in with your registered Google account</p>

        {(sessionExpired || error) && (
          <div className="mt-5 text-left">
            {sessionExpired && (
              <Alert variant="warning" title="Session expired" message="Please sign in again." />
            )}
            {error && <Alert variant="error" title="Sign-in failed" message={error} />}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-white text-sm font-semibold text-slate-800 shadow-sm outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-wait disabled:opacity-70"
        >
          <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          {loading ? "Signing in…" : "Continue with Google"}
        </button>
        <p className="mt-4 text-[11px] text-slate-400">Only Admin and Super Admin accounts can sign in.</p>
      </div>
    </div>
  );
}
