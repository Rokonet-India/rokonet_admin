"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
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
    <>
      <div className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-md flex-col justify-center p-6 sm:p-10">
          <div>
            <div className="mb-6 text-center lg:text-left">
              <div className="flex justify-center lg:justify-start mb-4">
                <Image
                  width={64}
                  height={64}
                  src="/images/logo/rokonet-icon.png"
                  alt="RoKonet"
                  className="h-16 w-16 object-contain"
                />
              </div>
              <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                Welcome to RoKonet
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sign in with your registered Google account.
              </p>
            </div>

            {sessionExpired && (
              <div className="mb-6">
                <Alert
                  variant="warning"
                  title="Session Expired"
                  message="Your session has expired. Please log in again."
                />
              </div>
            )}

            {error && (
              <div className="mb-6">
                <Alert variant="error" title="Login failed" message={error} />
              </div>
            )}

            <div className="mt-8 space-y-4">
              <Button
                className="w-full justify-center shadow-md py-3.5 text-base font-semibold"
                size="md"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                {loading ? "Signing in…" : "Continue with Google"}
              </Button>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}
