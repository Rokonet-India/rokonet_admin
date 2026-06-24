"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import UserAvatar from "@/components/common/UserAvatar";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import { MRViewResponse, fetchMRView } from "@/services/mrsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface MRViewProps {
  mrId: number;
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

export default function MRView({ mrId }: MRViewProps) {
  const router = useRouter();
  const [mr, setMR] = useState<MRViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view MR details.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchMRView(adminId, mrId, session.accessToken)
      .then((data) => {
        if (isMounted) {
          setMR(data);
        }
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to load MR details."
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
  }, [mrId]);

  useEffect(() => {
    if (!isLoading && error) {
      router.replace("/mr");
    }
  }, [isLoading, error, router]);

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="View MR"
        showTitle={false}
        items={[{ label: "MR", href: "/mr" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            View MR
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load MR" message={error} />
          )}

          {isLoading ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading MR details...
            </p>
          ) : mr ? (
            <>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <UserAvatar
                  name={mr.name}
                  profilePicture={mr.profile_picture}
                  size={80}
                />
                <div className="text-center sm:text-left">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {mr.name}
                  </h3>
                  <p className="mt-1 text-sm capitalize text-gray-500 dark:text-gray-400">
                    {mr.designation || mr.role}
                  </p>
                  <div className="mt-2">
                    <Badge
                      size="sm"
                      color={mr.is_active === 1 ? "success" : "error"}
                    >
                      {mr.is_active === 1 ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                <DetailItem
                  label="Connected Doctors"
                  value={mr.connected_doctors_count}
                />
                <DetailItem
                  label="Connected MRs"
                  value={mr.connected_mr_count}
                />
                <DetailItem label="Jobs" value={mr.job_count} />
                <DetailItem label="Tour Plans" value={mr.tour_plan_count} />
                <DetailItem label="Samples" value={mr.sample_count} />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="Mobile" value={mr.mobile} />
                <DetailItem label="Email" value={mr.email} />
                <DetailItem label="City" value={mr.city} />
                <DetailItem label="Headquarters" value={mr.headquarters} />
                <DetailItem label="Date of Birth" value={mr.dob} />
                <DetailItem label="Blood Group" value={mr.blood_group} />
                <DetailItem label="Qualification" value={mr.qualification} />
                <DetailItem label="Designation" value={mr.designation} />
                <DetailItem label="Created By" value={mr.created_by} />
                <DetailItem label="Updated By" value={mr.updated_by} />
                <DetailItem label="Created On" value={mr.created_on} />
                <DetailItem label="Updated On" value={mr.updated_on} />
                <DetailItem label="Last Login" value={mr.last_login} />
              </div>

              {mr.active_sessions && mr.active_sessions.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white/90">
                    Active Sessions
                  </h4>
                  <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
                    <div className="max-w-full overflow-x-auto">
                      <Table>
                        <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                          <TableRow>
                            <TableCell
                              isHeader
                              className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                            >
                              Device
                            </TableCell>
                            <TableCell
                              isHeader
                              className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                            >
                              Login Time
                            </TableCell>
                            <TableCell
                              isHeader
                              className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                            >
                              Elapsed
                            </TableCell>
                            <TableCell
                              isHeader
                              className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                            >
                              Expires At
                            </TableCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                          {mr.active_sessions.map((session) => (
                            <TableRow key={session.refresh_token_id}>
                              <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                                {session.device_name}
                              </TableCell>
                              <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                                {session.login_time}
                              </TableCell>
                              <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                                {session.elapsed}
                              </TableCell>
                              <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                                {session.expires_at}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <Link href="/mr">
                  <Button size="sm" variant="outline">
                    Back
                  </Button>
                </Link>
                <Link href={`/mr/${mr.id}/edit`}>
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
