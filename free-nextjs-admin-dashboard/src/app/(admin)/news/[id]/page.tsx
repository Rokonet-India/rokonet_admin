"use client";

import NewsView from "@/components/news/NewsView";
import { useParams } from "next/navigation";

export default function ViewNewsPage() {
  const params = useParams();
  const newsId = Number(params.id);

  return <NewsView newsId={newsId} />;
}
