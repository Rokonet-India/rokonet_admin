"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import {
  JobContact,
  JobViewResponse,
  fetchJobView,
  normalizeJobIsActive,
  updateJob,
} from "@/services/jobsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditJobFormProps {
  jobId: number;
}

const FORM_ID = "update-job-form";

const selectClassName =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800";

const emptyContact = (): JobContact => ({ name: "", number: "" });

export default function EditJobForm({ jobId }: EditJobFormProps) {
  const router = useRouter();
  const [job, setJob] = useState<JobViewResponse | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [company, setCompany] = useState("");
  const [experience, setExperience] = useState("");
  const [headquater, setHeadquater] = useState("");
  const [qualification, setQualification] = useState("");
  const [speciallity, setSpeciallity] = useState("");
  const [division, setDivision] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [contacts, setContacts] = useState<JobContact[]>([emptyContact()]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const addContact = () => {
    if (contacts.length < 4) {
      setContacts((prev) => [...prev, emptyContact()]);
    }
  };

  const removeContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateContact = (
    index: number,
    field: keyof JobContact,
    value: string
  ) => {
    setContacts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const applyJobData = (data: JobViewResponse) => {
    setJob(data);
    setTitle(data.title);
    setDescription(data.description);
    setLocation(data.location || "");
    setSalary(String(data.salary ?? ""));
    setCompany(data.company);
    setExperience(data.experience || "");
    setHeadquater(data.headquater || "");
    setQualification(data.qualification || "");
    setSpeciallity(data.speciallity || "");
    setDivision(data.division || "");
    setIsActive(String(normalizeJobIsActive(data.is_active)));

    const existingContacts: JobContact[] = [];
    [data.contact_1, data.contact_2, data.contact_3, data.contact_4].forEach(
      (c) => {
        if (c && (c.name?.trim() || c.number?.trim())) {
          existingContacts.push({
            name: c.name ?? "",
            number: c.number ?? "",
          });
        }
      }
    );
    setContacts(existingContacts.length > 0 ? existingContacts : [emptyContact()]);
  };

  const loadJob = useCallback(async () => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to edit job.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchJobView(jobId);
      applyJobData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load job details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (!isLoading && error && error.includes("sign in")) {
      router.replace("/signin");
    }
  }, [isLoading, error, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!title.trim() || !description.trim() || !company.trim()) {
      setError("Please fill in title, company, and description.");
      return;
    }

    const parsedSalary = Number(salary);
    if (!salary.trim() || Number.isNaN(parsedSalary) || parsedSalary < 0) {
      setError("Please enter a valid salary.");
      return;
    }

    const session = getAuthSession();
    if (!session?.userId || !job) {
      setError("Please sign in to update job.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateJob(jobId, {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        salary: parsedSalary,
        company: company.trim(),
        experience: experience.trim(),
        contact_1: {
          name: contacts[0]?.name.trim() ?? "",
          number: contacts[0]?.number.trim() ?? "",
        },
        contact_2: {
          name: contacts[1]?.name.trim() ?? "",
          number: contacts[1]?.number.trim() ?? "",
        },
        contact_3: {
          name: contacts[2]?.name.trim() ?? "",
          number: contacts[2]?.number.trim() ?? "",
        },
        contact_4: {
          name: contacts[3]?.name.trim() ?? "",
          number: contacts[3]?.number.trim() ?? "",
        },
        headquater: headquater.trim(),
        qualification: qualification.trim(),
        speciallity: speciallity.trim(),
        division: division.trim(),
        is_active: isActive === "1" ? 1 : 0,
      });

      router.push(`/jobs/${jobId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update job.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!job && !isLoading) {
    return (
      <div className="space-y-4">
        <nav className="text-sm text-gray-500 dark:text-gray-400">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-brand-500">
                Home
              </Link>
            </li>
            <li>
              <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
            </li>
            <li>
              <Link href="/jobs" className="hover:text-brand-500">
                Jobs
              </Link>
            </li>
          </ol>
        </nav>
        {error ? (
          <Alert variant="error" title="Unable to load job" message={error} />
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Job not found.
          </p>
        )}
        <Link href="/jobs">
          <Button size="sm" variant="outline">
            Back to Jobs
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <AdminEditFormLayout
      listLabel="Jobs"
      listHref="/jobs"
      entityName={job?.title ?? "Job"}
      entityHref={`/jobs/${jobId}`}
      pageTitle="Update Job"
      cancelHref={`/jobs/${jobId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading job details..."
      onRefresh={loadJob}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update job" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Job Details">
        <AdminEditFormSubSection title="Basic Information">
          <AdminEditFormField label="Title" required className="lg:col-span-2">
            <Input
              type="text"
              placeholder="Job title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Company" required>
            <Input
              type="text"
              placeholder="Company name"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Location">
            <Input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Salary" required>
            <Input
              type="number"
              min="0"
              placeholder="85000"
              value={salary}
              onChange={(event) => setSalary(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Experience">
            <Input
              type="text"
              placeholder="3-5 Years"
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Headquater">
            <Input
              type="text"
              placeholder="Headquater"
              value={headquater}
              onChange={(event) => setHeadquater(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Qualification">
            <Input
              type="text"
              placeholder="Qualification"
              value={qualification}
              onChange={(event) => setQualification(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Speciallity">
            <Input
              type="text"
              placeholder="Speciallity"
              value={speciallity}
              onChange={(event) => setSpeciallity(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Division">
            <Input
              type="text"
              placeholder="Division"
              value={division}
              onChange={(event) => setDivision(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Status">
            <select
              value={isActive}
              onChange={(event) => setIsActive(event.target.value)}
              className={selectClassName}
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </AdminEditFormField>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Contacts"
          onClear={() => setContacts([emptyContact()])}
        >
          <div className="lg:col-span-4 space-y-4">
            {contacts.map((contact, index) => (
              <div
                key={index}
                className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-800 dark:bg-gray-900/50 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Contact {index + 1} Name
                  </label>
                  <Input
                    type="text"
                    placeholder="Contact name"
                    value={contact.name}
                    onChange={(event) =>
                      updateContact(index, "name", event.target.value)
                    }
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Contact {index + 1} Number
                  </label>
                  <Input
                    type="tel"
                    placeholder="Contact number"
                    value={contact.number}
                    onChange={(event) =>
                      updateContact(index, "number", event.target.value)
                    }
                  />
                </div>
                {contacts.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeContact(index)}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-red-200 bg-white px-3.5 text-red-500 transition hover:bg-red-50 hover:text-red-600 dark:border-red-900/40 dark:bg-gray-900 dark:hover:bg-red-950/30"
                    title="Remove contact"
                  >
                    <i className="fa-solid fa-trash-can text-sm" />
                  </button>
                ) : null}
              </div>
            ))}

            {contacts.length < 4 ? (
              <div>
                <button
                  type="button"
                  onClick={addContact}
                  className="inline-flex items-center gap-2 rounded-lg border border-dashed border-brand-300 bg-brand-50/50 px-4 py-2.5 text-sm font-medium text-brand-600 transition hover:bg-brand-100/50 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-400 dark:hover:bg-brand-500/20"
                >
                  <i className="fa-solid fa-plus text-xs" />
                  Add Contact Field
                </button>
              </div>
            ) : null}
          </div>
        </AdminEditFormSubSection>

        <AdminEditFormSubSection title="Description">
          <AdminEditFormField label="Description" required className="lg:col-span-4">
            <TextArea
              rows={12}
              placeholder="Job description"
              value={description}
              onChange={setDescription}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
