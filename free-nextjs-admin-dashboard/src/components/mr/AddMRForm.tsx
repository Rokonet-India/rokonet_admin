"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import { createMR } from "@/services/mrsApi";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

export default function AddMRForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!name.trim() || !mobile.trim() || !email.trim()) {
      setError("Please fill in name, mobile, and email.");
      return;
    }

    if (!isValidPhone(mobile.trim())) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to create an MR.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createMR(
        {
          admin_id: adminId,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
        },
        session.accessToken
      );

      setSuccessMessage(response.message || "MR created successfully.");
      router.push("/mr");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create MR.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="Add MR"
        showTitle={false}
        items={[{ label: "MR", href: "/mr" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Add MR
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6"
        >
          {error && (
            <Alert variant="error" title="Unable to create MR" message={error} />
          )}
          {successMessage && (
            <Alert
              variant="success"
              title="MR created"
              message={successMessage}
            />
          )}

          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <div>
              <Label>Name</Label>
              <Input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <Label>Mobile</Label>
              <Input
                type="tel"
                placeholder="9876543210"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="mr@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link href="/mr">
              <Button size="sm" variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
