import AddJobForm from "@/components/jobs/AddJobForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Job | RoKonet Admin Dashboard",
  description: "Create a new job in the RoKonet admin dashboard",
};

export default function AddJobPage() {
  return <AddJobForm />;
}
