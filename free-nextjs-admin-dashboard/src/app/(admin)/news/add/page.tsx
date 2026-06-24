import AddNewsForm from "@/components/news/AddNewsForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add News | RoKonet Admin Dashboard",
  description: "Add a new news article in the RoKonet admin dashboard",
};

export default function AddNewsPage() {
  return <AddNewsForm />;
}
