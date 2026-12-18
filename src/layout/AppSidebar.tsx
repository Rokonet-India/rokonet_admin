"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { useSidebar } from "../context/SidebarContext";
import { isActivePath, NAV } from "./nav";

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, closeMobileSidebar } = useSidebar();
  const pathname = usePathname();
  const mini = !isExpanded && !isMobileOpen; // the mobile drawer always shows labels
  const hideOnMini = mini ? "lg:hidden" : "";

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 flex-col border-r border-slate-200 bg-surface text-slate-600 lg:flex dark:text-slate-300 ${
          isMobileOpen ? "flex" : "hidden"
        } ${mini ? "lg:w-16" : ""}`}
      >
        <div className={`mb-3 flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 ${mini ? "px-3 lg:justify-center lg:px-0" : "px-4"}`}>
          <Link href="/" className="flex items-center gap-2" onClick={closeMobileSidebar}>
            <Image src="/images/logo/rokonet-icon.png" alt="RoKonet" width={32} height={32} className="size-8 shrink-0 rounded-full" priority />
            <span className={`text-base font-semibold text-slate-900 dark:text-white ${hideOnMini}`}>RoKonet</span>
          </Link>
          <span className={`rounded-full bg-violet-100 px-1.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300 ${hideOnMini}`}>ADMIN</span>
          <button className="icon-btn ml-auto lg:hidden" onClick={closeMobileSidebar} aria-label="Close menu">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <nav className={`no-scrollbar flex-1 space-y-3 overflow-y-auto pb-3 ${mini ? "px-3 lg:px-2" : "px-3"}`}>
          {NAV.map(([group, items]) => (
            <div key={group} className="space-y-0.5">
              <div className={`px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase ${hideOnMini}`}>{group}</div>
              {items.map(({ path, label, icon }) => (
                <Link
                  key={path}
                  href={path}
                  onClick={closeMobileSidebar}
                  title={mini ? label : undefined}
                  aria-current={isActivePath(pathname, path) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-full px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${mini ? "lg:justify-center lg:px-0" : ""} ${
                    isActivePath(pathname, path)
                      ? "bg-violet-50 font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                      : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <i className={`${icon} w-[18px] shrink-0 text-center text-[15px]`} aria-hidden="true" />
                  <span className={hideOnMini}>{label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      {isMobileOpen && <div className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden" onClick={closeMobileSidebar} />}
    </>
  );
};

export default AppSidebar;
