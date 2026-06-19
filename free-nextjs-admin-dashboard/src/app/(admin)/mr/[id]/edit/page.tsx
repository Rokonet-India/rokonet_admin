"use client";

import CrudFormPage from "@/components/crud/CrudFormPage";
import { useParams } from "next/navigation";

export default function EditMRPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <CrudFormPage entityKey="mr" mode="edit" recordId={recordId} />;
}
