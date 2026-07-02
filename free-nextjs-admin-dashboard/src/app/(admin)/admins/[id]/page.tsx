"use client";

import AdminView from "@/components/admin/AdminView";
import { useParams } from "next/navigation";

export default function ViewAdminPage() {
  const params = useParams();
  const adminId = Number(params.id);

  return <AdminView adminId={adminId} />;
}
