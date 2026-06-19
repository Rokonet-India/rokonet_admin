"use client";

import CrudFormPage from "@/components/crud/CrudFormPage";
import { useParams } from "next/navigation";

export default function EditDoctorPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return (
    <CrudFormPage entityKey="doctor" mode="edit" recordId={recordId} />
  );
}
