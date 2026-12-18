"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import { CrudDataProvider } from "@/context/CrudDataContext";
import { useSidebar } from "@/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import React from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isExpanded } = useSidebar();

  return (
    <AuthGuard>
      <CrudDataProvider>
        <div className="min-h-screen">
          <AppSidebar />
          <div className={`min-w-0 ${isExpanded ? "lg:pl-60" : "lg:pl-16"}`}>
            <AppHeader />
            <main className="mx-auto max-w-[1600px] p-2 sm:p-3 lg:p-4">{children}</main>
          </div>
        </div>
      </CrudDataProvider>
    </AuthGuard>
  );
}
