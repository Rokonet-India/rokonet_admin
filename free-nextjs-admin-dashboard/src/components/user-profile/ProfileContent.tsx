"use client";

import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import EditProfileModal from "@/components/user-profile/EditProfileModal";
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
  const [isEditOpen, setIsEditOpen] = useState(false);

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
      const data = await fetchAdminProfile(adminId, session.accessToken);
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
    <div className="space-y-6">
      {error && (
        <Alert variant="error" title="Profile unavailable" message={error} />
      )}

      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={() => setIsEditOpen(true)}
          disabled={isLoading || !user}
        >
          Edit Profile
        </Button>
      </div>

      <UserMetaCard user={user} isLoading={isLoading} onEdit={() => setIsEditOpen(true)} />
      <UserInfoCard user={user} isLoading={isLoading} onEdit={() => setIsEditOpen(true)} />
      <UserAddressCard user={user} isLoading={isLoading} onEdit={() => setIsEditOpen(true)} />

      <EditProfileModal
        user={user}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdated={setUser}
      />
    </div>
  );
}
