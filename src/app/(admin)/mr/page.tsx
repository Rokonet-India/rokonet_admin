import MRCrud from "@/components/mr/MRCrud";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "MR | RoKonet Admin Dashboard",
  description: "Manage medical representatives in the RoKonet admin dashboard",
};

export default function MRPage() {
  return <MRCrud />;
}
