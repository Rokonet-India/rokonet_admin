"use client";
import React, { useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import {
  CalenderIcon,
  DocsIcon,
  GridIcon,
  GroupIcon,
  PaperPlaneIcon,
  TaskIcon,
  UserCircleIcon,
  UserIcon,
} from "../icons/index";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Home",
    path: "/",
  },
  {
    icon: <UserIcon />,
    name: "Doctor",
    path: "/doctor",
  },
  {
    icon: <GroupIcon />,
    name: "MR",
    path: "/mr",
  },
  {
    icon: <CalenderIcon />,
    name: "Activities",
    path: "/activities",
  },
  {
    icon: <i className="fa-solid fa-coins text-lg" />,
    name: "Coin Management",
    path: "/coins",
  },
  {
    icon: <PaperPlaneIcon />,
    name: "Send Notification",
    path: "/send-notification",
  },
  {
    icon: <UserCircleIcon />,
    name: "Admins",
    path: "/admins",
  },
  {
    icon: <TaskIcon />,
    name: "Jobs",
    path: "/jobs",
  },
  {
    icon: <DocsIcon />,
    name: "News",
    path: "/news",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const isActive = useCallback(
    (path: string) => {
      if (path === "/") {
        return pathname === "/";
      }

      return pathname === path || pathname.startsWith(`${path}/`);
    },
    [pathname]
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-3 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[220px]"
            : isHovered
            ? "w-[220px]"
            : "w-[72px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-6 flex  ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link
          href="/"
          className="text-lg font-bold text-gray-900 dark:text-white"
        >
          {isExpanded || isHovered || isMobileOpen ? "RoKonet" : "R"}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <ul className="flex flex-col gap-4">
            {navItems.map((nav) => (
              <li key={nav.name}>
                <Link
                  href={nav.path}
                  className={`menu-item group ${
                    isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                  }`}
                >
                  <span
                    className={`${
                      isActive(nav.path)
                        ? "menu-item-icon-active"
                        : "menu-item-icon-inactive"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
