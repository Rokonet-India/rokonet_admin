import PageShell from "@/components/common/PageShell";
import ProfileContent from "@/components/user-profile/ProfileContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile | Rokonet Admin",
  description: "Admin profile page for Rokonet Admin Dashboard",
};

export default function Profile() {
  return (
    <PageShell title="My Profile" icon="fa-solid fa-user" backHref="/">
      <ProfileContent />
    </PageShell>
  );
}
