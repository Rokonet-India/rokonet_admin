"use client";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";
import UserDropdown from "@/components/header/UserDropdown";
import { useSidebar } from "@/context/SidebarContext";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const AppHeader: React.FC = () => {
  const { isExpanded, toggleSidebar, toggleMobileSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-200 bg-surface/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <button className="icon-btn lg:hidden" onClick={toggleMobileSidebar} aria-label="Open menu">
        <i className="fa-solid fa-bars" />
      </button>
      <Link href="/" className="flex items-center gap-2 lg:hidden">
        <Image src="/images/logo/rokonet-icon.png" alt="" width={28} height={28} className="size-7 rounded-full" priority />
        <span className="text-[15px] font-semibold text-slate-900 dark:text-white">RoKonet</span>
      </Link>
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
