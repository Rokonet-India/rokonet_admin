"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { verifyMobileExists } from "@/services/authApi";

export interface MobileVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (verifiedMobile: string) => void;
  initialMobile?: string;
}

export default function MobileVerificationModal({
  isOpen,
  onClose,
  onSuccess,
  initialMobile = "",
}: MobileVerificationModalProps) {
  const [mobile, setMobile] = useState(initialMobile);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMobile(initialMobile);
      setError("");
      setIsLoading(false);
    }
  }, [isOpen, initialMobile]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedMobile = mobile.trim();

    if (!trimmedMobile) {
      setError("Please enter your mobile number.");
      return;
    }

    if (!isValidPhone(trimmedMobile)) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyMobileExists(trimmedMobile);

      if (result.exists) {
        onSuccess(trimmedMobile);
      } else {
        setError(
          result.message || "User not found. Please contact your administrator."
        );
      }
    } catch {
      setError("User not found. Please contact your administrator.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="w-full max-w-md p-6 sm:p-8"
      showCloseButton={false}
      closeOnOutsideClick={false}
      closeOnEscape={false}
      backdropClassName="fixed inset-0 h-full w-full bg-black/60 backdrop-blur-md"
    >
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 sm:text-2xl">
            Mobile Verification
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter your mobile number to sign in.
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <Alert variant="error" title="Verification Failed" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <Label htmlFor="mobile-input">
                Mobile Number <span className="text-error-500">*</span>
              </Label>
              <Input
                id="mobile-input"
                type="tel"
                placeholder="9639639639"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <Button
                className="w-full"
                size="md"
                type="submit"
                disabled={isLoading}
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
                    Verifying Mobile...
                  </span>
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
}
