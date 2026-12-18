"use client";

import Alert from "@/components/ui/alert/Alert";
import { fetchAdminProfile, AdminUser } from "@/services/adminProfileApi";
import { getAuthSession } from "@/services/authSession";
import React, { useCallback, useEffect, useState } from "react";
import UserAddressCard from "./UserAddressCard";
import UserInfoCard from "./UserInfoCard";
import UserMetaCard from "./UserMetaCard";

export default function ProfileContent() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view your profile.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchAdminProfile(adminId);
      setUser(data.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load profile data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return (
    <div className="space-y-3">
      {error && (
        <Alert variant="error" title="Profile unavailable" message={error} />
      )}

      {/* Name and Role Header Card */}
      <UserMetaCard user={user} isLoading={isLoading} />

      <UserInfoCard user={user} isLoading={isLoading} />
      <UserAddressCard user={user} isLoading={isLoading} />
    </div>
  );
}

