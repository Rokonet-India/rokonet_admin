import NewsCrud from "@/components/news/NewsCrud";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "News | RoKonet Admin Dashboard",
  description: "Manage news in the RoKonet admin dashboard",
};

export default function NewsPage() {
  return <NewsCrud />;
}
