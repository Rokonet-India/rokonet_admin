"use client";

import Label from "@/components/form/Label";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import {
  AdminUser,
  updateAdminProfile,
} from "@/services/adminProfileApi";
import { getAuthSession, updateAuthProfile } from "@/services/authSession";
import { isValidPhone, normalizePhoneValue, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getBloodGroupSelectOptions } from "@/lib/bloodGroupOptions";
import React, { FormEvent, useEffect, useState } from "react";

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

interface EditProfileModalProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (user: AdminUser) => void;
}

export default function EditProfileModal({
  user,
  isOpen,
  onClose,
  onUpdated,
}: EditProfileModalProps) {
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !isOpen) {
      return;
    }

    setName(user.name);
    setEmail(user.email || "");
    setMobile(normalizePhoneValue(user.mobile));
    setHeadquarters(user.headquarters || "");
    setDob(user.dob || "");
    setBloodGroup(user.blood_group || "");
    setRegistrationNo(user.registration_no || "");
    setClinicName(user.clinic_name || "");
    setClinicAddress(user.clinic_address || "");
    setQualification(user.qualification || "");
    setDesignation(user.designation || "");
    setCity(user.city || "");
    setProfilePicture(user.profile_picture);
    setError("");
  }, [user, isOpen]);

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
      setError("Please fill in name and mobile.");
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

      onUpdated(response.user);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="m-4 max-w-[700px]">
      <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Edit Profile
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            Update your details to keep your profile up-to-date.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col">
          {error && (
            <div className="mb-4 px-2">
              <Alert variant="error" title="Update failed" message={error} />
            </div>
          )}

          <div className="custom-scrollbar max-h-[450px] overflow-y-auto px-2 pb-3">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div className="col-span-2">
                <Label>Full Name</Label>
                <Input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  type="tel"
                  value={mobile}
                  onChange={(event) => setMobile(event.target.value)}
                />
              </div>
              <div>
                <Label>Designation</Label>
                <Input
                  type="text"
                  value={designation}
                  onChange={(event) => setDesignation(event.target.value)}
                />
              </div>
              <div>
                <Label>Qualification</Label>
                <Input
                  type="text"
                  value={qualification}
                  onChange={(event) => setQualification(event.target.value)}
                />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <DatePicker
                  id="profile-dob"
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
                  value={registrationNo}
                  onChange={(event) => setRegistrationNo(event.target.value)}
                />
              </div>
              <div>
                <Label>City</Label>
                <Input
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </div>
              <div>
                <Label>Headquarters</Label>
                <Input
                  type="text"
                  value={headquarters}
                  onChange={(event) => setHeadquarters(event.target.value)}
                />
              </div>
              <div>
                <Label>Clinic Name</Label>
                <Input
                  type="text"
                  value={clinicName}
                  onChange={(event) => setClinicName(event.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Label>Clinic Address</Label>
                <TextArea
                  rows={3}
                  value={clinicAddress}
                  onChange={setClinicAddress}
                />
              </div>
              <div className="col-span-2">
                <Label>Profile Picture</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-gray-400 dark:file:bg-brand-500/10 dark:file:text-brand-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 px-2 lg:justify-end">
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Close
            </Button>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
