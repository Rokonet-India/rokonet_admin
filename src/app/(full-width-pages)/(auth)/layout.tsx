import { ThemeProvider } from "@/context/ThemeContext";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-black">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[url('/images/auth/login-bg.png')] bg-cover bg-center bg-no-repeat"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-slate-950/40"
      />
      <ThemeProvider>
        <div className="relative z-1 flex min-h-screen w-full items-center justify-center">
          {children}
        </div>
      </ThemeProvider>
    </div>
  );
}
