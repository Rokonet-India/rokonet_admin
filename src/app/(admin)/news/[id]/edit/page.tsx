"use client";

import EditNewsForm from "@/components/news/EditNewsForm";
import { useParams } from "next/navigation";

export default function EditNewsPage() {
  const params = useParams();
  const recordId = Number(params.id);

  return <EditNewsForm newsId={recordId} />;
}
