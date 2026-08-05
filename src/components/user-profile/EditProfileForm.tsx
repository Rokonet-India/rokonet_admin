"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { getBloodGroupSelectOptions } from "@/lib/bloodGroupOptions";
import { isValidPhone, normalizePhoneValue, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import {
  AdminUser,
  fetchAdminProfile,
  updateAdminProfile,
} from "@/services/adminProfileApi";
import { getAuthSession, updateAuthProfile } from "@/services/authSession";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

const FORM_ID = "update-user-profile-form";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EditProfileForm() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [registrationNo, setRegistrationNo] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [qualification, setQualification] = useState("");
  const [designation, setDesignation] = useState("");
  const [city, setCity] = useState("");
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyUserData = (data: AdminUser) => {
    setUser(data);
    setName(data.name);
    setEmail(data.email || "");
    setMobile(normalizePhoneValue(data.mobile));
    setHeadquarters(data.headquarters || "");
    setDob(data.dob || "");
    setBloodGroup(data.blood_group || "");
    setRegistrationNo(data.registration_no || "");
    setClinicName(data.clinic_name || "");
    setClinicAddress(data.clinic_address || "");
    setQualification(data.qualification || "");
    setDesignation(data.designation || "");
    setCity(data.city || "");
    setProfilePicture(data.profile_picture);
  };

  const loadProfile = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit your profile.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchAdminProfile(adminId, session.accessToken);
      applyUserData(data.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load profile data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setProfilePicture(base64);
    } catch {
      setError("Failed to read profile picture.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!name.trim() || !mobile.trim()) {
      setError("Please fill in name and mobile number.");
      return;
    }

    if (!isValidPhone(mobile.trim())) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId || !user) {
      setError("Please sign in to update your profile.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await updateAdminProfile({
        admin_id: adminId,
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        profile_picture: profilePicture,
        headquarters: headquarters.trim() || null,
        dob: dob.trim() || null,
        blood_group: bloodGroup.trim() || null,
        registration_no: registrationNo.trim() || null,
        clinic_name: clinicName.trim() || null,
        clinic_address: clinicAddress.trim() || null,
        qualification: qualification.trim() || null,
        designation: designation.trim() || null,
        city: city.trim() || null,
      });

      updateAuthProfile({
        name: response.user.name,
        mobile: response.user.mobile,
        role: response.user.role,
      });

      router.push("/profile");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Profile"
      listHref="/profile"
      entityName="Edit Profile"
      entityHref="/profile/edit"
      pageTitle="Edit Profile"
      cancelHref="/profile"
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading profile details..."
      onRefresh={loadProfile}
      onSubmit={handleSubmit}
      showFooterActions
      hideEntityBreadcrumb
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update profile" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details" hideTitle>
        <AdminEditFormSubSection
          title="Basic Information"
          hideTitle
          onClear={() => {
            if (user) {
              applyUserData(user);
            }
          }}
        >
          <AdminEditFormField label="Full Name" required>
            <Input
              type="text"
              placeholder="Your full name"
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

          <AdminEditFormField label="Official Email">
            <Input
              type="email"
              placeholder="user@rokonet.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Designation">
            <Input
              type="text"
              placeholder="Designation"
              value={designation}
              onChange={(event) => setDesignation(event.target.value)}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Additional Personal Details"
          hideTitle
          onClear={() => {
            setDob("");
            setBloodGroup("");
            setQualification("");
          }}
        >
          <AdminEditFormField label="Qualification">
            <Input
              type="text"
              placeholder="Qualification (e.g. MBBS, MBA)"
              value={qualification}
              onChange={(event) => setQualification(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Date of Birth">
            <DatePicker
              id="user-profile-dob"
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

          <AdminEditFormField label="Profile Picture" className="lg:col-span-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-gray-400 dark:file:bg-brand-500/10 dark:file:text-brand-400"
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>

      <AdminEditFormSection title="Address & Location" hideTitle>
        <AdminEditFormSubSection
          title="Location & Clinic Details"
          hideTitle
          onClear={() => {
            setCity("");
            setHeadquarters("");
            setRegistrationNo("");
            setClinicName("");
          }}
        >
          <AdminEditFormField label="City">
            <Input
              type="text"
              placeholder="City"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Headquarters">
            <Input
              type="text"
              placeholder="Headquarters"
              value={headquarters}
              onChange={(event) => setHeadquarters(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Registration No.">
            <Input
              type="text"
              placeholder="Registration No."
              value={registrationNo}
              onChange={(event) => setRegistrationNo(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Clinic Name">
            <Input
              type="text"
              placeholder="Clinic Name"
              value={clinicName}
              onChange={(event) => setClinicName(event.target.value)}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Clinic Address"
          hideTitle
          onClear={() => setClinicAddress("")}
        >
          <AdminEditFormField label="Clinic Address" className="lg:col-span-4">
            <TextArea
              placeholder="Full clinic address"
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
