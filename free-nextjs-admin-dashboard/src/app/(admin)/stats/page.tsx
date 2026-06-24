import StatsContent from "@/components/stats/StatsContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stats | RoKonet Admin Dashboard",
  description: "View statistics in the RoKonet admin dashboard",
};

export default function StatsPage() {
  return <StatsContent />;
}
