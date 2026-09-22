import CoinManagement from "@/components/coins/CoinManagement";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Coin Management | RoKonet Admin Dashboard",
  description:
    "Manage MR & Doctor coin rewards, referral incentives, feature consumption limits, and coin packages.",
};

export default function CoinsPage() {
  return <CoinManagement />;
}
