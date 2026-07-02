import JobCrud from "@/components/jobs/JobCrud";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jobs | RoKonet Admin Dashboard",
  description: "Manage jobs in the RoKonet admin dashboard",
};

export default function JobsPage() {
  return <JobCrud />;
}
