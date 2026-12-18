"use client";
import React, { createContext, useContext, useState } from "react";

type SidebarContextType = {
  /** Desktop: full sidebar (true) or icons-only rail (false). Kept across visits. */
  isExpanded: boolean;
  /** Mobile: drawer open. */
  isMobileOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);
const KEY = "admin_sidebar_mini";

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider");
  return context;
};

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Safe to read on first render: AuthGuard keeps the shell unrendered until the client takes over.
  const [isExpanded, setIsExpanded] = useState(() => typeof window === "undefined" || localStorage.getItem(KEY) !== "1");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleSidebar = () =>
    setIsExpanded((prev) => {
      localStorage.setItem(KEY, prev ? "1" : "0");
      return !prev;
    });

  return (
    <SidebarContext.Provider
      value={{
        isExpanded,
        isMobileOpen,
        toggleSidebar,
        toggleMobileSidebar: () => setIsMobileOpen((prev) => !prev),
        closeMobileSidebar: () => setIsMobileOpen(false),
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};
