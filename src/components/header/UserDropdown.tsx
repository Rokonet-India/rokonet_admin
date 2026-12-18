"use client";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import UserAvatar from "@/components/common/UserAvatar";
import { logoutUser } from "@/services/authApi";
import { AdminUser, fetchAdminProfile } from "@/services/adminProfileApi";
import { clearAuthSession, getAuthSession } from "@/services/authSession";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function UserDropdown() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchAdminProfile(adminId)
      .then((data) => {
        if (isMounted) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (isMounted && session.name) {
          setUser({
            id: adminId,
            name: session.name,
            mobile: session.mobile ?? "",
            email: null,
            role: session.role || "admin",
            profile_picture: null,
            headquarters: null,
            dob: null,
            blood_group: null,
            registration_no: null,
            clinic_name: null,
            clinic_address: null,
            qualification: null,
            designation: null,
            city: null,
            created_by: null,
            updated_by: null,
            is_active: 1,
            created_on: "",
            updated_on: "",
          });
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function toggleDropdown(e: React.MouseEvent<HTMLButtonElement, MouseEvent>) {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await logoutUser();
    } catch {
      // Clear local session even if the server logout call fails.
    } finally {
      clearAuthSession();
      setIsLoggingOut(false);
      setShowSignOutConfirm(false);
      router.push("/signin");
    }
  };

  const openSignOutConfirm = () => {
    closeDropdown();
    setShowSignOutConfirm(true);
  };

  const displayName = isLoading ? "..." : user?.name || "Admin";
  const displayEmail = user?.email || user?.mobile || "";

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="dropdown-toggle flex items-center gap-2 rounded-full pl-2 hover:bg-slate-100 dark:hover:bg-white/5"
      >
        <span className="hidden text-right leading-tight sm:block">
          <span className="block text-xs font-medium text-slate-900 dark:text-white">{displayName}</span>
          <span className="block text-[11px] text-slate-500 capitalize">{user?.role || "Admin"}</span>
        </span>
        {isLoading ? (
          <span className="size-7 rounded-full bg-slate-200 dark:bg-slate-700" />
        ) : (
          <UserAvatar name={displayName} profilePicture={user?.profile_picture} size={28} />
        )}
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-1 w-56 rounded-xl border border-slate-200 bg-surface p-1 text-xs shadow-lg"
      >
        <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-700">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">{displayName}</span>
            <span className="rounded-full bg-violet-100 px-1.5 text-[10px] font-semibold text-violet-700 capitalize dark:bg-violet-500/20 dark:text-violet-300">
              {user?.role || "Admin"}
            </span>
          </div>
          {displayEmail && <div className="truncate text-slate-500">{displayEmail}</div>}
        </div>
        <DropdownItem
          onItemClick={closeDropdown}
          tag="a"
          href="/profile"
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
        >
          <i className="fa-regular fa-user w-3.5" /> My Profile
        </DropdownItem>
        <DropdownItem
          onItemClick={closeDropdown}
          tag="a"
          href="/profile/edit"
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
        >
          <i className="fa-regular fa-pen-to-square w-3.5" /> Edit Profile
        </DropdownItem>
        <button
          type="button"
          onClick={openSignOutConfirm}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <i className="fa-solid fa-arrow-right-from-bracket w-3.5" />
          {isLoggingOut ? "Signing out..." : "Logout"}
        </button>
      </Dropdown>

      <ConfirmDialog
        isOpen={showSignOutConfirm}
        title="Are You Sure You Want to Sign Out?"
        cancelText="Cancel"
        confirmText="Sign Out"
        variant="danger"
        onCancel={() => setShowSignOutConfirm(false)}
        onConfirm={handleLogout}
        isConfirmLoading={isLoggingOut}
      />
    </div>
  );
}
