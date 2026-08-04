"use client";

import React, { useEffect, useRef, useState } from "react";
import PinInput from "@/components/form/input/PinInput";
import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { loginUser } from "@/services/authApi";
import { saveAuthSession, syncAuthCookie } from "@/services/authSession";
import { useRouter } from "next/navigation";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Step = "request" | "verify" | "reset";

interface ApiResponse {
    status: string;
    message?: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function postJson<T extends ApiResponse>(
    endpoint: string,
    body: Record<string, string>
): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const data = (await res.json()) as T;
    if (!res.ok || data.status !== "success") {
        throw new Error(data.message ?? "Request failed. Please try again.");
    }
    return data;
}

/* ------------------------------------------------------------------ */
/* OTP Input sub-component                                             */
/* ------------------------------------------------------------------ */

function OtpInput({
    value,
    onChange,
    disabled,
}: {
    value: string;
    onChange: (v: string) => void;
    disabled: boolean;
}) {
    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
    const length = 4;
    const digits = Array.from({ length }, (_, i) => value[i] ?? "");

    const focus = (i: number) => inputsRef.current[i]?.focus();

    const handleChange = (i: number, raw: string) => {
        const digit = raw.replace(/\D/g, "").slice(-1);
        const next = [...digits];
        next[i] = digit;
        onChange(next.join("").replace(/\s+/g, ""));
        if (digit && i < length - 1) focus(i + 1);
    };

    const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            if (digits[i]) {
                const next = [...digits];
                next[i] = "";
                onChange(next.join("").replace(/\s+/g, ""));
            } else if (i > 0) {
                e.preventDefault();
                const next = [...digits];
                next[i - 1] = "";
                onChange(next.join("").replace(/\s+/g, ""));
                focus(i - 1);
            }
        }
        if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); focus(i - 1); }
        if (e.key === "ArrowRight" && i < length - 1) { e.preventDefault(); focus(i + 1); }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
        if (pasted) { onChange(pasted); focus(Math.min(pasted.length, length - 1)); }
    };

    return (
        <div className="flex items-center justify-between gap-3">
            {digits.map((digit, i) => (
                <input
                    key={i}
                    ref={(el) => { inputsRef.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    disabled={disabled}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKey(i, e)}
                    onPaste={handlePaste}
                    aria-label={`OTP digit ${i + 1}`}
                    className={`h-12 w-full max-w-16 rounded-lg border appearance-none px-0 py-2.5 text-center text-lg font-semibold shadow-theme-xs focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800 ${disabled
                        ? "cursor-not-allowed border-gray-300 text-gray-500 dark:border-gray-700 dark:text-gray-400"
                        : "border-gray-300 bg-transparent text-gray-800 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700"
                        }`}
                />
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Main Modal                                                          */
/* ------------------------------------------------------------------ */

interface ForgotPinModalProps {
    prefillMobile?: string;
    onClose: () => void;
}

export default function ForgotPinModal({
    prefillMobile = "",
    onClose,
}: ForgotPinModalProps) {
    const router = useRouter();
    const [step, setStep] = useState<Step>("request");
    const mobile = prefillMobile;
    const [otp, setOtp] = useState("");
    const [newPin, setNewPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Close on Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [onClose]);

    /* ---------- Step 1: Send OTP ---------- */
    const handleRequestOtp = async () => {
        setError("");
        setLoading(true);
        try {
            await postJson(apiEndpoints.auth.forgotPin, { mobile: mobile.trim() });
            setStep("verify");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to send OTP.");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Step 2: Verify OTP ---------- */
    const handleVerifyOtp = async () => {
        setError("");
        if (!/^\d{4}$/.test(otp)) { setError("Enter the complete 4-digit OTP."); return; }
        setLoading(true);
        try {
            await postJson(apiEndpoints.auth.verifyPinResetOtp, {
                mobile: mobile.trim(),
                otp,
            });
            setStep("reset");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid OTP.");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Step 3: Reset PIN → auto-login → dashboard ---------- */
    const handleResetPin = async () => {
        setError("");
        if (!/^\d{4}$/.test(newPin)) { setError("PIN must be exactly 4 digits."); return; }
        setLoading(true);
        try {
            // 1. Reset the PIN
            await postJson(apiEndpoints.auth.resetPin, {
                mobile: mobile.trim(),
                new_pin: newPin,
            });

            // 2. Auto-login with the new PIN
            const loginRes = await loginUser({ mobile: mobile.trim(), pin: newPin });
            if (loginRes.status !== "success") {
                throw new Error(loginRes.message ?? "Login failed after PIN reset.");
            }

            // 3. Save session and sync cookie
            saveAuthSession({
                mobile: mobile.trim(),
                loggedIn: true,
                accessToken: loginRes.access_token,
                refreshToken: loginRes.refresh_token,
                tokenType: loginRes.token_type,
                userId: loginRes.id,
                name: loginRes.name,
                role: loginRes.role,
            });
            syncAuthCookie();

            // 4. Redirect to dashboard
            router.push("/");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to reset PIN.");
            setLoading(false);
        }
    };

    /* ---------- Step meta ---------- */
    const stepMeta: Record<Step, { title: string; subtitle: string }> = {
        request: {
            title: "Reset PIN",
            subtitle: "An OTP will be sent to your registered mobile number.",
        },
        verify: {
            title: "Verify OTP",
            subtitle: `Enter the 4-digit OTP sent to +91 ${mobile}.`,
        },
        reset: {
            title: "Set New PIN",
            subtitle: "Enter your new 4-digit PIN.",
        },
    };

    const { title, subtitle } = stepMeta[step];

    /* ---------- Spinner helper ---------- */
    const Spinner = () => (
        <span className="flex items-center gap-2">
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
        </span>
    );

    /* ---------- Render ---------- */
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-pin-title"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 shadow-2xl p-6 sm:p-8">

                {/* Close button */}
                <button
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" clipRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
                    </svg>
                </button>

                {/* Step progress bar */}
                <div className="flex items-center gap-1.5 mb-6">
                    {(["request", "verify", "reset"] as Step[]).map((s, idx) => {
                        const order: Step[] = ["request", "verify", "reset"];
                        const current = order.indexOf(step);
                        return (
                            <div
                                key={s}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${idx <= current ? "bg-brand-500" : "bg-gray-200 dark:bg-gray-700"
                                    }`}
                            />
                        );
                    })}
                </div>

                {/* Header */}
                <div className="mb-6">
                    <h2
                        id="forgot-pin-title"
                        className="text-xl font-semibold text-gray-800 dark:text-white/90"
                    >
                        {title}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-4 rounded-xl border border-error-500 bg-error-50 dark:border-error-500/30 dark:bg-error-500/15 p-4">
                        <div className="flex items-start gap-2.5">
                            <svg className="mt-0.5 shrink-0 text-error-500 fill-current" width="16" height="16" viewBox="0 0 24 24">
                                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm1 13a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 002 0V7a1 1 0 00-1-1z" />
                            </svg>
                            <p className="text-sm text-error-700 dark:text-error-400">{error}</p>
                        </div>
                    </div>
                )}

                {/* ---- Step 1: Request OTP ---- */}
                {step === "request" && (
                    <div className="space-y-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Mobile Number
                            </label>
                            <input
                                type="tel"
                                value={mobile}
                                readOnly
                                className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500 cursor-default select-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            />
                        </div>
                        <button
                            onClick={handleRequestOtp}
                            disabled={loading}
                            className="flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? <><Spinner /> Sending OTP...</> : "Send OTP"}
                        </button>
                    </div>
                )}

                {/* ---- Step 2: Verify OTP ---- */}
                {step === "verify" && (
                    <div className="space-y-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Enter OTP <span className="text-error-500">*</span>
                            </label>
                            <OtpInput value={otp} onChange={setOtp} disabled={loading} />
                        </div>
                        <button
                            onClick={handleVerifyOtp}
                            disabled={loading || !/^\d{4}$/.test(otp)}
                            className="flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? <><Spinner /> Verifying...</> : "Verify OTP"}
                        </button>
                        <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                            Didn&apos;t receive it?{" "}
                            <button
                                onClick={() => { setOtp(""); setError(""); handleRequestOtp(); }}
                                disabled={loading}
                                className="font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400 disabled:opacity-50"
                            >
                                Resend OTP
                            </button>
                        </p>
                    </div>
                )}

                {/* ---- Step 3: Set New PIN ---- */}
                {step === "reset" && (
                    <div className="space-y-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Mobile Number
                            </label>
                            <input
                                type="tel"
                                value={mobile}
                                readOnly
                                className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500 cursor-default select-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                New PIN <span className="text-error-500">*</span>
                            </label>
                            <PinInput value={newPin} onChange={setNewPin} disabled={loading} />
                        </div>
                        <button
                            onClick={handleResetPin}
                            disabled={loading || !/^\d{4}$/.test(newPin)}
                            className="flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? <><Spinner /> Updating PIN...</> : "Update PIN"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
