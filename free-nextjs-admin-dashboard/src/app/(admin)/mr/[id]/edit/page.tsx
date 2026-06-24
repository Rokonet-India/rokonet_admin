"use client";

import EditMRForm from "@/components/mr/EditMRForm";
import { useParams } from "next/navigation";

export default function EditMRPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <EditMRForm mrId={recordId} />;
}
