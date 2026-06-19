"use client";

import CrudFormPage from "@/components/crud/CrudFormPage";
import { useParams } from "next/navigation";

export default function EditNewsPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <CrudFormPage entityKey="news" mode="edit" recordId={recordId} />;
}
