"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import { CrudDataProvider } from "@/context/CrudDataContext";
import { useSidebar } from "@/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  // Dynamic padding offsets main content for the fixed sidebar without horizontal overflow
  const mainContentOffset = isMobileOpen
    ? "lg:pl-0"
    : isExpanded || isHovered
    ? "lg:pl-[220px]"
    : "lg:pl-[72px]";

  return (
    <AuthGuard>
      <CrudDataProvider>
        <div className="min-h-screen overflow-x-hidden">
        {/* Sidebar and Backdrop */}
        <AppSidebar />
        <Backdrop />
        {/* Main Content Area */}
        <div
          className={`min-w-0 w-full transition-all duration-300 ease-in-out ${mainContentOffset}`}
        >
          {/* Header */}
          <AppHeader />
          {/* Page Content */}
          <div className="p-4 mx-auto w-full max-w-full md:p-6">{children}</div>
        </div>
        </div>
      </CrudDataProvider>
    </AuthGuard>
  );
}
