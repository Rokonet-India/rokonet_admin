import AdminCrud from "@/components/admin/AdminCrud";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admins | RoKonet Admin Dashboard",
  description: "Manage admins in the RoKonet admin dashboard",
};

export default function AdminsPage() {
  return <AdminCrud />;
}
