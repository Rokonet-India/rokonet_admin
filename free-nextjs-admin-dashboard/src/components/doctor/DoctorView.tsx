"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import UserAvatar from "@/components/common/UserAvatar";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import { DoctorViewResponse, fetchDoctorView } from "@/services/doctorsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface DoctorViewProps {
  doctorId: number;
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  const display =
    value === null || value === undefined || value === ""
      ? "—"
      : String(value);

  return (
    <div>
      <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
        {display}
      </p>
    </div>
  );
}

export default function DoctorView({ doctorId }: DoctorViewProps) {
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view doctor details.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchDoctorView(adminId, doctorId, session.accessToken)
      .then((data) => {
        if (isMounted) {
          setDoctor(data);
        }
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

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="View Doctor"
        showTitle={false}
        items={[{ label: "Doctor", href: "/doctor" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            View Doctor
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load doctor" message={error} />
          )}

          {isLoading ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading doctor details...
            </p>
          ) : doctor ? (
            <>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <UserAvatar
                  name={doctor.name}
                  profilePicture={doctor.profile_picture}
                  size={80}
                />
                <div className="text-center sm:text-left">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {doctor.name}
                  </h3>
                  <p className="mt-1 text-sm capitalize text-gray-500 dark:text-gray-400">
                    {doctor.designation || doctor.role}
                  </p>
                  <div className="mt-2">
                    <Badge
                      size="sm"
                      color={doctor.is_active === 1 ? "success" : "error"}
                    >
                      {doctor.is_active === 1 ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <DetailItem
                  label="Connected Doctors"
                  value={doctor.connected_doctors_count}
                />
                <DetailItem
                  label="Connected MRs"
                  value={doctor.connected_mr_count}
                />
                <DetailItem
                  label="Requirements"
                  value={doctor.requirement_count}
                />
                <DetailItem label="Jobs" value={doctor.job_count} />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Mobile" value={doctor.mobile} />
                <DetailItem label="Email" value={doctor.email} />
                <DetailItem label="City" value={doctor.city} />
                <DetailItem label="Headquarters" value={doctor.headquarters} />
                <DetailItem label="Date of Birth" value={doctor.dob} />
                <DetailItem label="Blood Group" value={doctor.blood_group} />
                <DetailItem
                  label="Registration No."
                  value={doctor.registration_no}
                />
                <DetailItem label="Qualification" value={doctor.qualification} />
                <DetailItem label="Designation" value={doctor.designation} />
                <DetailItem label="Clinic Name" value={doctor.clinic_name} />
                <DetailItem
                  label="Clinic Address"
                  value={doctor.clinic_address}
                />
                <DetailItem label="Created By" value={doctor.created_by} />
                <DetailItem label="Updated By" value={doctor.updated_by} />
                <DetailItem label="Created On" value={doctor.created_on} />
                <DetailItem label="Updated On" value={doctor.updated_on} />
                <DetailItem label="Last Login" value={doctor.last_login} />
              </div>

              <div className="flex items-center justify-end gap-3">
                <Link href="/doctor">
                  <Button size="sm" variant="outline">
                    Back
                  </Button>
                </Link>
                <Link href={`/doctor/${doctor.id}/edit`}>
                  <Button size="sm">Edit</Button>
                </Link>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
