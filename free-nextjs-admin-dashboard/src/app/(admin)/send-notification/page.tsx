import SendNotificationForm from "@/components/notification/SendNotificationForm";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Send Notification | RoKonet Admin Dashboard",
  description: "Send push notifications in the RoKonet admin dashboard",
};

export default function SendNotificationPage() {
  return <SendNotificationForm />;
}
