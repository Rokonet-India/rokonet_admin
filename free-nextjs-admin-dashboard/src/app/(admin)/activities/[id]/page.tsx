"use client";

import ActivityView from "@/components/activities/ActivityView";
import { useParams } from "next/navigation";

export default function ViewActivityPage() {
  const params = useParams();
  const activityId = Number(params.id);

  return <ActivityView activityId={activityId} />;
}
