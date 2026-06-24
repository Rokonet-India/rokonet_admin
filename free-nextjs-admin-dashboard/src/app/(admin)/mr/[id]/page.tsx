"use client";

import MRView from "@/components/mr/MRView";
import { useParams } from "next/navigation";

export default function ViewMRPage() {
  const params = useParams();
  const mrId = Number(params.id);

  return <MRView mrId={mrId} />;
}
