"use client";

import JobView from "@/components/jobs/JobView";
import { useParams } from "next/navigation";

export default function ViewJobPage() {
  const params = useParams();
  const jobId = Number(params.id);

  return <JobView jobId={jobId} />;
}
