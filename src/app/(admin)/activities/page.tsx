import ActivitiesCrud from "@/components/activities/ActivitiesCrud";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Activities | RoKonet Admin Dashboard",
  description: "Manage activities in the RoKonet admin dashboard",
};

export default function ActivitiesPage() {
  return <ActivitiesCrud />;
}
