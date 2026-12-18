"use client";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";
import UserDropdown from "@/components/header/UserDropdown";
import { useSidebar } from "@/context/SidebarContext";
import React from "react";

const AppHeader: React.FC = () => {
  const { isExpanded, toggleSidebar, toggleMobileSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-200 bg-surface px-3">
      <button className="icon-btn lg:hidden" onClick={toggleMobileSidebar} aria-label="Open menu">
        <i className="fa-solid fa-bars" />
      </button>
      <button
        className="icon-btn hidden lg:grid"
        onClick={toggleSidebar}
        aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
        title={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
      >
        <i className={`fa-solid ${isExpanded ? "fa-angles-left" : "fa-angles-right"}`} />
      </button>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggleButton />
        <UserDropdown />
      </div>
    </header>
  );
};

export default AppHeader;
