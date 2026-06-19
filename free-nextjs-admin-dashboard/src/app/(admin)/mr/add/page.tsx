import CrudFormPage from "@/components/crud/CrudFormPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add MR | RoKonet Admin Dashboard",
  description: "Add a new medical representative in the RoKonet admin dashboard",
};

export default function AddMRPage() {
  return <CrudFormPage entityKey="mr" mode="add" />;
}
