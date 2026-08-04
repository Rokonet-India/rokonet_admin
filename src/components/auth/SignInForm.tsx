"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import MobileVerificationModal from "@/components/auth/MobileVerificationModal";
import EnterPinModal from "@/components/auth/EnterPinModal";
import ForgotPinModal from "@/components/auth/ForgotPinModal";
import { isAuthenticated, syncAuthCookie } from "@/services/authSession";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function SignInForm() {
  const router = useRouter();
  const [sessionExpired, setSessionExpired] = useState(false);

  const [showMobileModal, setShowMobileModal] = useState(true);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [verifiedMobile, setVerifiedMobile] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isExpired = params.get("reason") === "session_expired";
    setSessionExpired(isExpired);

    if (isExpired) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }

    if (isAuthenticated()) {
      syncAuthCookie();
      router.replace("/");
    }
  }, [router]);

  const handleOpenMobileModal = () => {
    setShowPinModal(false);
    setShowForgotPin(false);
    setShowMobileModal(true);
  };

  const handleMobileVerificationSuccess = (mobile: string) => {
    setVerifiedMobile(mobile);
    setShowMobileModal(false);
    setShowPinModal(true);
  };

  const handleChangeMobile = () => {
    setShowPinModal(false);
    setShowMobileModal(true);
  };

  const handleOpenForgotPin = () => {
    setShowPinModal(false);
    setShowForgotPin(true);
  };

  const handleClosePinModal = () => {
    setShowPinModal(false);
    setShowMobileModal(true);
  };

  return (
    <>
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto p-6 sm:p-10">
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
                Click the button below to initiate modal authentication.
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

            <div className="mt-8 space-y-4">
              <Button
                className="w-full justify-center shadow-md py-3.5 text-base font-semibold"
                size="md"
                onClick={handleOpenMobileModal}
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Mobile Verification Popup */}
      <MobileVerificationModal
        isOpen={showMobileModal}
        onClose={() => setShowMobileModal(false)}
        onSuccess={handleMobileVerificationSuccess}
        initialMobile={verifiedMobile}
      />

      {/* Step 2: Enter PIN Popup */}
      <EnterPinModal
        isOpen={showPinModal}
        mobile={verifiedMobile}
        onClose={handleClosePinModal}
        onForgotPin={handleOpenForgotPin}
        onChangeMobile={handleChangeMobile}
      />

      {/* Forgot PIN Modal */}
      {showForgotPin && (
        <ForgotPinModal
          prefillMobile={verifiedMobile}
          onClose={() => {
            setShowForgotPin(false);
            if (verifiedMobile) {
              setShowPinModal(true);
            }
          }}
        />
      )}
    </>
  );
}
