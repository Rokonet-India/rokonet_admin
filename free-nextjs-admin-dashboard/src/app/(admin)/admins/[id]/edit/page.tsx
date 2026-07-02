"use client";

import EditAdminForm from "@/components/admin/EditAdminForm";
import { useParams } from "next/navigation";

export default function EditAdminPage() {
  const params = useParams();
  const adminId = Number(params.id);

  return <EditAdminForm adminId={adminId} />;
}
