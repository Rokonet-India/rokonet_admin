import AddAdminForm from "@/components/admin/AddAdminForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Admin | RoKonet Admin Dashboard",
  description: "Create a new admin in the RoKonet admin dashboard",
};

export default function AddAdminPage() {
  return <AddAdminForm />;
}
