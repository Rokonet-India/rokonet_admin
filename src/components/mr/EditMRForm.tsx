"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import { formatDisplayName } from "@/components/common/adminListUtils";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { getBloodGroupSelectOptions } from "@/lib/bloodGroupOptions";
import { isValidPhone, normalizePhoneValue, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getAuthSession } from "@/services/authSession";
import {
  MRViewResponse,
  fetchMRView,
  updateMR,
} from "@/services/mrsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditMRFormProps {
  mrId: number;
}

const FORM_ID = "update-mr-form";

export default function EditMRForm({ mrId }: EditMRFormProps) {
  const router = useRouter();
  const [mr, setMR] = useState<MRViewResponse | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [qualification, setQualification] = useState("");
  const [designation, setDesignation] = useState("");
  const [city, setCity] = useState("");
  const [company, setCompany] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyMRData = (data: MRViewResponse) => {
    setMR(data);
    setName(data.name);
    setMobile(normalizePhoneValue(data.mobile));
    setEmail(data.email || "");
    setHeadquarters(data.headquarters || "");
    setDob(data.dob || "");
    setBloodGroup(data.blood_group || "");
    setQualification(data.qualification || "");
    setDesignation(data.designation || "");
    setCity(data.city || "");
    setCompany(data.company_name || data.company || "");
    setIsActive(String(data.is_active));
  };

  const loadMR = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit MR details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchMRView(adminId, mrId, session.accessToken);
      applyMRData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load MR details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [mrId]);

  useEffect(() => {
    loadMR();
  }, [loadMR]);

  useEffect(() => {
    if (!isLoading && error && !mr) {
      router.replace("/mr");
    }
  }, [isLoading, error, mr, router]);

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

    if (!adminId || !mr) {
      setError("Please sign in to update MR details.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateMR(
        {
          admin_id: adminId,
          user_id: mr.id,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          role: "mr",
          company_name: company.trim() || null,
          company: company.trim() || null,
          headquarters: headquarters.trim() || null,
          dob: dob.trim() || null,
          blood_group: bloodGroup.trim() || null,
          qualification: qualification.trim() || null,
          designation: designation.trim() || null,
          city: city.trim() || null,
          is_active: Number(isActive),
        },
        session.accessToken
      );

      router.push(`/mr/${mr.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update MR.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mr && !isLoading) {
    return null;
  }

  return (
    <AdminEditFormLayout
      listLabel="MR"
      listHref="/mr"
      entityName={mr ? formatDisplayName(mr.name) : "MR"}
      entityHref={`/mr/${mrId}`}
      pageTitle="Update MR"
      cancelHref={`/mr/${mrId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading MR details..."
      onRefresh={loadMR}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update MR" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            setName("");
            setMobile("");
            setEmail("");
            setIsActive("1");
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
          <AdminEditFormField label="Status">
            <Select
              key={`status-${isActive}`}
              options={[
                { value: "1", label: "Active" },
                { value: "0", label: "Inactive" },
              ]}
              placeholder="Select status"
              defaultValue={isActive}
              onChange={setIsActive}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Additional Details"
          onClear={() => {
            setDob("");
            setBloodGroup("");
            setHeadquarters("");
            setCity("");
            setCompany("");
            setQualification("");
            setDesignation("");
          }}
        >
          <AdminEditFormField label="Company">
            <Input
              type="text"
              placeholder="Sun Pharma"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Date of Birth">
            <DatePicker
              id={`mr-dob-${mrId}`}
              value={dob}
              onValueChange={setDob}
              placeholder="Select date of birth"
              disableFuture
            />
          </AdminEditFormField>
          <AdminEditFormField label="Blood Group">
            <Select
              key={`blood-group-${bloodGroup}`}
              options={getBloodGroupSelectOptions(bloodGroup)}
              placeholder="Select blood group"
              defaultValue={bloodGroup}
              onChange={setBloodGroup}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Headquarters">
            <Input
              type="text"
              placeholder="Mumbai"
              value={headquarters}
              onChange={(event) => setHeadquarters(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="City">
            <Input
              type="text"
              placeholder="Pune"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Qualification">
            <Input
              type="text"
              placeholder="B.Pharm"
              value={qualification}
              onChange={(event) => setQualification(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Designation">
            <Input
              type="text"
              placeholder="Medical Representative"
              value={designation}
              onChange={(event) => setDesignation(event.target.value)}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
