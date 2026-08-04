"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import { formatDisplayName } from "@/components/common/adminListUtils";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { getBloodGroupSelectOptions } from "@/lib/bloodGroupOptions";
import { isValidPhone, normalizePhoneValue, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getAuthSession } from "@/services/authSession";
import {
  DoctorViewResponse,
  fetchDoctorView,
  updateDoctor,
} from "@/services/doctorsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditDoctorFormProps {
  doctorId: number;
}

const FORM_ID = "update-doctor-form";

export default function EditDoctorForm({ doctorId }: EditDoctorFormProps) {
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorViewResponse | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [registrationNo, setRegistrationNo] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [qualification, setQualification] = useState("");
  const [designation, setDesignation] = useState("");
  const [city, setCity] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyDoctorData = (data: DoctorViewResponse) => {
    setDoctor(data);
    setName(data.name);
    setMobile(normalizePhoneValue(data.mobile));
    setEmail(data.email || "");
    setHeadquarters(data.headquarters || "");
    setDob(data.dob || "");
    setBloodGroup(data.blood_group || "");
    setRegistrationNo(data.registration_no || "");
    setClinicName(data.clinic_name || "");
    setClinicAddress(data.clinic_address || "");
    setQualification(data.qualification || "");
    setDesignation(data.designation || "");
    setCity(data.city || "");
    setIsActive(String(data.is_active));
  };

  const loadDoctor = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit doctor details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchDoctorView(adminId, doctorId, session.accessToken);
      applyDoctorData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctor details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  useEffect(() => {
    if (!isLoading && error && !doctor) {
      router.replace("/doctor");
    }
  }, [isLoading, error, doctor, router]);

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

    if (!adminId || !doctor) {
      setError("Please sign in to update doctor details.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateDoctor(
        {
          admin_id: adminId,
          user_id: doctor.id,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          role: "doctor",
          headquarters: headquarters.trim() || null,
          dob: dob.trim() || null,
          blood_group: bloodGroup.trim() || null,
          registration_no: registrationNo.trim() || null,
          clinic_name: clinicName.trim() || null,
          clinic_address: clinicAddress.trim() || null,
          qualification: qualification.trim() || null,
          designation: designation.trim() || null,
          city: city.trim() || null,
          is_active: Number(isActive),
        },
        session.accessToken
      );

      router.push(`/doctor/${doctor.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update doctor."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!doctor && !isLoading) {
    return null;
  }

  return (
    <AdminEditFormLayout
      listLabel="Doctor"
      listHref="/doctor"
      entityName={doctor ? formatDisplayName(doctor.name) : "Doctor"}
      entityHref={`/doctor/${doctorId}`}
      pageTitle="Update Doctor"
      cancelHref={`/doctor/${doctorId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading doctor details..."
      onRefresh={loadDoctor}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update doctor" message={error} />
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
              placeholder="Dr. John Doe"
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
              placeholder="doctor@hospital.com"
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
          }}
        >
          <AdminEditFormField label="Date of Birth">
            <DatePicker
              id={`doctor-dob-${doctorId}`}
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
        </AdminEditFormSubSection>
      </AdminEditFormSection>

      <AdminEditFormSection title="Professional Details">
        <AdminEditFormSubSection
          title="Registration & Clinic"
          onClear={() => {
            setRegistrationNo("");
            setQualification("");
            setDesignation("");
            setClinicName("");
          }}
        >
          <AdminEditFormField label="Registration No.">
            <Input
              type="text"
              placeholder="MHMC12345"
              value={registrationNo}
              onChange={(event) => setRegistrationNo(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Qualification">
            <Input
              type="text"
              placeholder="MBBS"
              value={qualification}
              onChange={(event) => setQualification(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Designation">
            <Input
              type="text"
              placeholder="Physician"
              value={designation}
              onChange={(event) => setDesignation(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Clinic Name">
            <Input
              type="text"
              placeholder="City Clinic"
              value={clinicName}
              onChange={(event) => setClinicName(event.target.value)}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Clinic Address"
          onClear={() => setClinicAddress("")}
        >
          <AdminEditFormField label="Clinic Address" className="lg:col-span-4">
            <TextArea
              placeholder="Clinic address"
              rows={3}
              value={clinicAddress}
              onChange={setClinicAddress}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
