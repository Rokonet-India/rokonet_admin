"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import { getAuthSession } from "@/services/authSession";
import {
  AIGenerateJobData,
  JobContact,
  createJob,
  generateJobWithAI,
  normalizeJobIsActive,
} from "@/services/jobsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-job-form";

const selectClassName =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800";

const emptyContact = (): JobContact => ({ name: "", number: "" });

export default function AddJobForm() {
  const router = useRouter();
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
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyOptionalText = (
    value: string | null | undefined,
    setter: (next: string) => void
  ) => {
    if (value != null) {
      setter(value);
    }
  };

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

  const applyJobFromAI = (data: AIGenerateJobData) => {
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    applyOptionalText(data.company, setCompany);
    applyOptionalText(data.location, setLocation);
    applyOptionalText(data.experience, setExperience);
    applyOptionalText(data.qualification, setQualification);
    applyOptionalText(data.headquater, setHeadquater);
    applyOptionalText(data.speciallity, setSpeciallity);
    applyOptionalText(data.division, setDivision);

    if (data.salary != null && !Number.isNaN(data.salary)) {
      setSalary(String(data.salary));
    }

    const aiContacts: JobContact[] = [];
    [data.contact_1, data.contact_2, data.contact_3, data.contact_4].forEach(
      (c) => {
        if (c && (c.name?.trim() || c.number?.trim())) {
          aiContacts.push({
            name: c.name ?? "",
            number: c.number ?? "",
          });
        }
      }
    );
    setContacts(aiContacts.length > 0 ? aiContacts : [emptyContact()]);

    if (data.is_active != null) {
      setIsActive(normalizeJobIsActive(data.is_active) === 1 ? "1" : "0");
    }
  };

  const handleGenerateWithAI = async () => {
    setError("");

    if (!aiPrompt.trim()) {
      setError("Please enter an AI prompt before generating.");
      return;
    }

    setIsGenerating(true);

    try {
      const data = await generateJobWithAI({
        content_type: "job",
        content_text: aiPrompt.trim(),
      });

      applyJobFromAI(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate job with AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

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
    if (!session?.userId) {
      setError("Please sign in to create a job.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createJob({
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

      router.push("/jobs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearBasicFields = () => {
    setTitle("");
    setCompany("");
    setLocation("");
    setSalary("");
    setExperience("");
    setHeadquater("");
    setQualification("");
    setSpeciallity("");
    setDivision("");
    setIsActive("1");
  };

  return (
    <AdminEditFormLayout
      listLabel="Jobs"
      listHref="/jobs"
      entityName=""
      entityHref="/jobs"
      pageTitle="Create Job with AI"
      cancelHref="/jobs"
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
            <Alert variant="error" title="Unable to create job" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection hideTitle>
        <div className="rounded-xl border-2 border-brand-300 bg-brand-50/40 p-4 md:p-5 dark:border-brand-500/30 dark:bg-brand-500/5">
          <AdminEditFormSubSection hideTitle>
            <AdminEditFormField label="AI Prompt" className="lg:col-span-4">
              <TextArea
                rows={4}
                placeholder="Need MR in Pune for cardio portfolio, 2-4 years experience, salary 5-7 LPA..."
                value={aiPrompt}
                onChange={setAiPrompt}
              />
            </AdminEditFormField>
            <div className="lg:col-span-4">
              <button
                type="button"
                onClick={handleGenerateWithAI}
                disabled={isGenerating || isSubmitting}
                className="inline-flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isGenerating ? "Generating..." : "Generate with AI"}
              </button>
            </div>
          </AdminEditFormSubSection>
        </div>
      </AdminEditFormSection>

      <AdminEditFormSection title="Job Details">
        <AdminEditFormSubSection title="Basic Information" onClear={clearBasicFields}>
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

        <AdminEditFormSubSection
          title="Description"
          onClear={() => setDescription("")}
        >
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
