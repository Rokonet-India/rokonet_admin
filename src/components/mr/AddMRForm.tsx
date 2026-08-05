"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getAuthSession } from "@/services/authSession";
import { createMR } from "@/services/mrsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-mr-form";

export default function AddMRForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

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
      await createMR(
        {
          admin_id: adminId,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          company_name: company.trim() || undefined,
          company: company.trim() || undefined,
        },
        session.accessToken
      );

      router.push("/mr");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create MR.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="MR"
      listHref="/mr"
      entityName=""
      entityHref="/mr"
      pageTitle="Create MR"
      cancelHref="/mr"
      formId={FORM_ID}
      hideEntityBreadcrumb
      isSubmitting={isSubmitting}
      showFooterActions
      submitLabel="Save"
      submittingLabel="Saving..."
      onSubmit={handleSubmit}
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to create MR" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details" hideTitle>
        <AdminEditFormSubSection
          title="Basic Information"
          hideTitle
          onClear={() => {
            setName("");
            setMobile("");
            setEmail("");
            setCompany("");
          }}
        >
          <AdminEditFormField label="Name" required>
            <Input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Mobile No." required>
            <Input
              type="tel"
              placeholder="9876543210"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Official Email" required>
            <Input
              type="email"
              placeholder="mr@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Company">
            <Input
              type="text"
              placeholder="Sun Pharma"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
