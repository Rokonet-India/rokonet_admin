import AddActivityForm from "@/components/activities/AddActivityForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Activity | RoKonet Admin Dashboard",
  description: "Add a new activity in the RoKonet admin dashboard",
};

export default function AddActivityPage() {
  return <AddActivityForm />;
}
