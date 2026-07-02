"use client";

import EditJobForm from "@/components/jobs/EditJobForm";
import { useParams } from "next/navigation";

export default function EditJobPage() {
  const params = useParams();
  const jobId = Number(params.id);

  return <EditJobForm jobId={jobId} />;
}
