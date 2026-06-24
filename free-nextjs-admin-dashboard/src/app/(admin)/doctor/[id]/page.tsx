"use client";

import DoctorView from "@/components/doctor/DoctorView";
import { useParams } from "next/navigation";

export default function ViewDoctorPage() {
  const params = useParams();
  const doctorId = Number(params.id);

  return <DoctorView doctorId={doctorId} />;
}
