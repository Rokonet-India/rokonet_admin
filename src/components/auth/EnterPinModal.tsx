"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Input from "@/components/form/input/InputField";
import PinInput from "@/components/form/input/PinInput";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { loginUser, isAdminOrSuperAdminRole } from "@/services/authApi";
import { saveAuthSession, syncAuthCookie } from "@/services/authSession";
import { useRouter } from "next/navigation";

export interface EnterPinModalProps {
  isOpen: boolean;
  mobile: string;
  onClose: () => void;
  onForgotPin: () => void;
  onChangeMobile?: () => void;
}

export default function EnterPinModal({
  isOpen,
  mobile,
  onClose,
  onForgotPin,
  onChangeMobile,
}: EnterPinModalProps) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const lastSubmittedPinRef = useRef<string>("");

  useEffect(() => {
    if (isOpen) {
      setPin("");
      setError("");
      setIsLoading(false);
      lastSubmittedPinRef.current = "";
    }
  }, [isOpen]);

  const submitPin = useCallback(
    async (pinValue: string) => {
      setError("");

      if (!pinValue || pinValue.length !== 4 || !/^\d{4}$/.test(pinValue)) {
        setError("Please enter a valid 4-digit PIN.");
        return;
      }

      setIsLoading(true);

      try {
        const response = await loginUser({
          mobile: mobile.trim(),
          pin: pinValue.trim(),
        });

        if (response.status !== "success") {
          setError(response.message || "Incorrect PIN. Please try again.");
          setIsLoading(false);
          return;
        }

        // Check user role: Only Admin and Super Admin are allowed to log in.
        if (!isAdminOrSuperAdminRole(response.role)) {
          setError("Only Admin and Super Admin users are allowed to log in.");
          setIsLoading(false);
          return;
        }

        // Save session using existing implementation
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

        syncAuthCookie();

        onClose();
        router.push("/");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Incorrect PIN. Please try again."
        );
        setIsLoading(false);
      }
    },
    [mobile, onClose, router]
  );

  const handleSubmit = (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    submitPin(pin);
  };

  const handlePinChange = (newPin: string) => {
    setPin(newPin);
    if (error) setError("");
    if (newPin.length < 4) {
      lastSubmittedPinRef.current = "";
    }
  };

  useEffect(() => {
    if (
      pin.length === 4 &&
      /^\d{4}$/.test(pin) &&
      !isLoading &&
      lastSubmittedPinRef.current !== pin
    ) {
      lastSubmittedPinRef.current = pin;
      submitPin(pin);
    }
  }, [pin, isLoading, submitPin]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="w-full max-w-md p-6 sm:p-8"
      showCloseButton={true}
      backdropClassName="fixed inset-0 h-full w-full bg-black/60 backdrop-blur-md"
    >
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 sm:text-2xl">
            Enter PIN
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter your 4-digit security PIN to access your account.
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <Alert variant="error" title="Authentication Error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="readonly-mobile" className="mb-0">
                  Mobile Number
                </Label>
                {onChangeMobile && (
                  <button
                    type="button"
                    onClick={onChangeMobile}
                    className="text-xs font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    Change
                  </button>
                )}
              </div>
              <Input
                id="readonly-mobile"
                type="tel"
                value={mobile}
                disabled={true}
                className="cursor-not-allowed bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
              />
            </div>

            <div>
              <Label>
                4-Digit PIN <span className="text-error-500">*</span>
              </Label>
              <PinInput
                value={pin}
                onChange={handlePinChange}
                disabled={isLoading}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onForgotPin}
                className="text-sm font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400"
              >
                Forgot PIN?
              </button>
            </div>

            <div>
              <Button
                className="w-full"
                size="md"
                type="submit"
                disabled={isLoading || pin.length !== 4}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    Verifying PIN...
                  </span>
                ) : (
                  "Verify PIN"
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
}

