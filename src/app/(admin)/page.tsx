import type { Metadata } from "next";
import HomeStatsDashboard from "@/components/dashboard/HomeStatsDashboard";
import React from "react";

export const metadata: Metadata = {
  title: "Rokonet Admin Dashboard",
  description: "RoKonet admin dashboard overview and platform statistics",
};

export default function HomePage() {
  return (
    <div className="grid grid-cols-12 gap-3 md:gap-4">
      <div className="col-span-12">
        <HomeStatsDashboard />
      </div>
    </div>
  );
}
