import type { Metadata } from "next";
import HomeStatsDashboard from "@/components/dashboard/HomeStatsDashboard";

export const metadata: Metadata = {
  title: "Rokonet Admin Dashboard",
  description: "RoKonet admin dashboard overview and platform statistics",
};

export default function HomePage() {
  return <HomeStatsDashboard />;
}
