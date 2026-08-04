"use client";
import Input from "@/components/form/input/InputField";
import PinInput from "@/components/form/input/PinInput";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import ForgotPinModal from "@/components/auth/ForgotPinModal";
import { loginUser } from "@/services/authApi";
import {
  isAuthenticated,
  saveAuthSession,
  syncAuthCookie,
} from "@/services/authSession";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { useRouter } from "next/navigation";
import React, { FormEvent, useEffect, useState } from "react";

export default function SignInForm() {
  const router = useRouter();
  const [sessionExpired, setSessionExpired] = useState(false);
  const [showForgotPin, setShowForgotPin] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isExpired = params.get("reason") === "session_expired";
    setSessionExpired(isExpired);

    // Remove the ?reason= param from the URL so a refresh doesn't re-show the message
    if (isExpired) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }

    if (isAuthenticated()) {
      syncAuthCookie();
      router.replace("/");
    }
  }, [router]);
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!mobile.trim() || pin.length !== 4) {
      setError("Please enter your mobile number and 4-digit PIN.");
      return;
    }

    if (!/^\d{4}$/.test(pin)) {
      setError("PIN must contain exactly 4 digits.");
      return;
    }

    if (!isValidPhone(mobile.trim())) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await loginUser({
        mobile: mobile.trim(),
        pin: pin.trim(),
      });

      if (response.status !== "success") {
        setError(response.message || "Login failed. Please try again.");
        return;
      }

      saveAuthSession({
        mobile: mobile.trim(),
        loggedIn: true,
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        tokenType: response.token_type,
        userId: response.id,
        name: response.name,
        role: response.role,
      });

      setSuccessMessage(response.message || "Login successful.");
      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto sm:pt-10">
          <div>
            <div className="mb-5 sm:mb-8">
              <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                Sign In
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Enter your mobile number and PIN to sign in!
              </p>
            </div>
            <div>
              {error && (
                <div className="mb-5">
                  <Alert variant="error" title="Login failed" message={error} />
                </div>
              )}
              {sessionExpired && !error && (
                <div className="mb-5">
                  <Alert
                    variant="warning"
                    title="Session expired"
                    message="Your session has expired. Please sign in again."
                  />
                </div>
              )}
              {successMessage && (
                <div className="mb-5">
                  <Alert
                    variant="success"
                    title="Success"
                    message={successMessage}
                  />
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  <div>
                    <Label>
                      Mobile <span className="text-error-500">*</span>{" "}
                    </Label>
                    <Input
                      placeholder="9639639639"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <Label>
                      PIN <span className="text-error-500">*</span>{" "}
                    </Label>
                    <PinInput
                      value={pin}
                      onChange={setPin}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowForgotPin(true)}
                      className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                    >
                      Forgot PIN?
                    </button>
                  </div>
                  <div>
                    <Button
                      className="w-full"
                      size="sm"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Signing in..." : "Sign in"}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot PIN modal — overlays the login screen */}
      {showForgotPin && (
        <ForgotPinModal
          prefillMobile={mobile}
          onClose={() => setShowForgotPin(false)}
        />
      )}
    </>
  );
}
