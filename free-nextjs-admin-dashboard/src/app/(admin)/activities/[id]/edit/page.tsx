"use client";

import EditActivityForm from "@/components/activities/EditActivityForm";
import { useParams } from "next/navigation";

export default function EditActivityPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <EditActivityForm activityId={recordId} />;
}
