"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import {
  DoctorViewResponse,
  fetchDoctorView,
  updateDoctor,
} from "@/services/doctorsApi";
import { isValidPhone, normalizePhoneValue, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getBloodGroupSelectOptions } from "@/lib/bloodGroupOptions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useEffect, useState } from "react";

interface EditDoctorFormProps {
  doctorId: number;
}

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

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit doctor details.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchDoctorView(adminId, doctorId, session.accessToken)
      .then((data) => {
        if (!isMounted) {
          return;
        }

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
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to load doctor details."
        );
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [doctorId]);

  useEffect(() => {
    if (!isLoading && error) {
      router.replace("/doctor");
    }
  }, [isLoading, error, router]);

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb
          pageTitle="Edit Doctor"
          showTitle={false}
          items={[{ label: "Doctor", href: "/doctor" }]}
        />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading doctor details...
        </p>
      </div>
    );
  }

  if (!doctor) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="Edit Doctor"
        showTitle={false}
        items={[
          { label: "Doctor", href: "/doctor" },
          { label: doctor.name, href: `/doctor/${doctor.id}` },
        ]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Edit Doctor
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6"
        >
          {error && (
            <Alert variant="error" title="Unable to update doctor" message={error} />
          )}

          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <div>
              <Label>Name</Label>
              <Input
                type="text"
                placeholder="Dr. John Doe"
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
                placeholder="doctor@hospital.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div>
              <Label>Status</Label>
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
            </div>
            <div>
              <Label>Headquarters</Label>
              <Input
                type="text"
                placeholder="Mumbai"
                value={headquarters}
                onChange={(event) => setHeadquarters(event.target.value)}
              />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <DatePicker
                id={`doctor-dob-${doctorId}`}
                value={dob}
                onValueChange={setDob}
                placeholder="Select date of birth"
                disableFuture
              />
            </div>
            <div>
              <Label>Blood Group</Label>
              <Select
                key={`blood-group-${bloodGroup}`}
                options={getBloodGroupSelectOptions(bloodGroup)}
                placeholder="Select blood group"
                defaultValue={bloodGroup}
                onChange={setBloodGroup}
              />
            </div>
            <div>
              <Label>Registration No.</Label>
              <Input
                type="text"
                placeholder="MHMC12345"
                value={registrationNo}
                onChange={(event) => setRegistrationNo(event.target.value)}
              />
            </div>
            <div>
              <Label>Qualification</Label>
              <Input
                type="text"
                placeholder="MBBS"
                value={qualification}
                onChange={(event) => setQualification(event.target.value)}
              />
            </div>
            <div>
              <Label>Designation</Label>
              <Input
                type="text"
                placeholder="Physician"
                value={designation}
                onChange={(event) => setDesignation(event.target.value)}
              />
            </div>
            <div>
              <Label>City</Label>
              <Input
                type="text"
                placeholder="Pune"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </div>
            <div>
              <Label>Clinic Name</Label>
              <Input
                type="text"
                placeholder="City Clinic"
                value={clinicName}
                onChange={(event) => setClinicName(event.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Clinic Address</Label>
              <TextArea
                placeholder="Clinic address"
                rows={3}
                value={clinicAddress}
                onChange={setClinicAddress}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link href={`/doctor/${doctor.id}`}>
              <Button size="sm" variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
