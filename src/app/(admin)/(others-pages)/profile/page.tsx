import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ProfileContent from "@/components/user-profile/ProfileContent";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Profile | Rokonet Admin",
  description: "Admin profile page for Rokonet Admin Dashboard",
};

export default function Profile() {
  return (
    <div>
      <PageBreadcrumb pageTitle="User Profile" showTitle={false} className="mb-4" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <ProfileContent />
      </div>
    </div>
  );
}

