"use client";

import EditDoctorForm from "@/components/doctor/EditDoctorForm";
import { useParams } from "next/navigation";

export default function EditDoctorPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <EditDoctorForm doctorId={recordId} />;
}
