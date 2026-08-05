import EditProfileForm from "@/components/user-profile/EditProfileForm";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Edit Profile | Rokonet Admin",
  description: "Edit admin profile page for Rokonet Admin Dashboard",
};

export default function EditProfilePage() {
  return <EditProfileForm />;
}
