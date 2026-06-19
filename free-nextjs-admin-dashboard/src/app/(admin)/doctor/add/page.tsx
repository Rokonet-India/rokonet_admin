import CrudFormPage from "@/components/crud/CrudFormPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Doctor | RoKonet Admin Dashboard",
  description: "Add a new doctor in the RoKonet admin dashboard",
};

export default function AddDoctorPage() {
  return <CrudFormPage entityKey="doctor" mode="add" />;
}
