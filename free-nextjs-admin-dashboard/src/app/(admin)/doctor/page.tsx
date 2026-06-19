import DoctorCrud from "@/components/doctor/DoctorCrud";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Doctor | RoKonet Admin Dashboard",
  description: "Manage doctors in the RoKonet admin dashboard",
};

export default function DoctorPage() {
  return <DoctorCrud />;
}
