import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "RoKonet",
  },
  description: "Sign in to RoKonet Admin Dashboard",
};

export default function SignIn() {
  return <SignInForm />;
}
