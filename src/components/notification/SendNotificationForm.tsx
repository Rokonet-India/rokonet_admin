"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import { fetchCitiesByState, fetchStatesList } from "@/services/commonApi";
import { fetchDoctorsList, Doctor } from "@/services/doctorsApi";
import { fetchMRsList, MR } from "@/services/mrsApi";
import {
  NotificationItem,
  fetchNotificationsList,
  sendNotification,
} from "@/services/notificationsApi";
import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

const FORM_ID = "send-notification-form";

const STATE_CITY_MAP: Record<string, string[]> = {
  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Thane",
    "Sangli",
    "Aurangabad",
    "Kolhapur",
    "Solapur",
    "Amravati",
  ],
  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
    "Gandhinagar",
    "Anand",
  ],
  Delhi: [
    "New Delhi",
    "North Delhi",
    "South Delhi",
    "East Delhi",
    "West Delhi",
    "Central Delhi",
  ],
  Karnataka: [
    "Bengaluru",
    "Mysuru",
    "Hubballi",
    "Mangaluru",
    "Belagavi",
    "Kalaburagi",
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tirunelveli",
  ],
  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Varanasi",
    "Agra",
    "Noida",
    "Ghaziabad",
    "Prayagraj",
  ],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"],
};

const cellClass = "border-b border-slate-100 px-2 py-1.5 text-center text-[13px] whitespace-nowrap text-slate-700 dark:border-slate-700/60 dark:text-slate-300";

interface CustomMultiSelectProps {
  label: string;
  placeholder?: string;
  allOptionLabel: string;
  options: { value: string; text: string }[];
  selectedValues: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

function CustomMultiSelect({
  label,
  placeholder = "Select options",
  allOptionLabel,
  options,
  selectedValues,
  onChange,
  disabled = false,
}: CustomMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter((opt) =>
      opt.text.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [options, search]);

  const isAllSelected = selectedValues.includes("all");

  const toggleOption = (val: string) => {
    if (disabled) return;

    if (val === "all") {
      if (isAllSelected) {
        onChange([]);
      } else {
        onChange(["all"]);
      }
      return;
    }

    let next = selectedValues.filter((v) => v !== "all");
    if (next.includes(val)) {
      next = next.filter((v) => v !== val);
    } else {
      next.push(val);
    }

    if (next.length === options.length) {
      onChange(["all"]);
    } else {
      onChange(next);
    }
  };

  const removeTag = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    if (val === "all") {
      onChange([]);
    } else {
      onChange(selectedValues.filter((v) => v !== val));
    }
  };

  const renderDisplayText = () => {
    if (selectedValues.length === 0) {
      return <span className="text-gray-400 dark:text-gray-500">{placeholder}</span>;
    }
    if (isAllSelected) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
          {allOptionLabel}
          <button
            type="button"
            onClick={(e) => removeTag("all", e)}
            className="hover:text-brand-800 dark:hover:text-brand-200"
          >
            ×
          </button>
        </span>
      );
    }

    return selectedValues.map((val) => {
      const found = options.find((opt) => opt.value === val);
      return (
        <span
          key={val}
          className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-800 dark:text-white/90"
        >
          {found?.text || val}
          <button
            type="button"
            onClick={(e) => removeTag(val, e)}
            className="hover:text-red-500"
          >
            ×
          </button>
        </span>
      );
    });
  };

  return (
    <div ref={containerRef} className="w-full">
      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
        {label}
      </label>

      <div className="relative">
        <div
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          className={`flex min-h-[44px] w-full cursor-pointer flex-wrap items-center justify-between gap-1.5 rounded-lg border border-gray-300 bg-white p-2 text-sm shadow-theme-xs transition dark:border-gray-700 dark:bg-gray-900 ${
            disabled ? "opacity-50 cursor-not-allowed" : "hover:border-gray-400"
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {renderDisplayText()}
          </div>
          <svg
            className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {isOpen && (
          <div className="absolute left-0 right-0 z-[100] mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            {options.length > 6 && (
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="mb-2 w-full rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-800 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            )}

            <div className="flex flex-col gap-1">
              <div
                onClick={() => toggleOption("all")}
                className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  isAllSelected
                    ? "bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <span>{allOptionLabel}</span>
                {isAllSelected && <span>✓</span>}
              </div>

              <hr className="my-1 border-gray-100 dark:border-gray-800" />

              {filteredOptions.map((opt) => {
                const isSelected = isAllSelected || selectedValues.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => toggleOption(opt.value)}
                    className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-xs transition ${
                      isSelected
                        ? "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 font-medium"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span>{opt.text}</span>
                    {isSelected && <span>✓</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SendNotificationForm() {
  const [title, setTitle] = useState("");
  const [moduleName, setModuleName] = useState("Doctor");
  const [selectedMRs, setSelectedMRs] = useState<string[]>(["all"]);
  const [selectedDoctors, setSelectedDoctors] = useState<string[]>(["all"]);
  const [selectedStates, setSelectedStates] = useState<string[]>(["all"]);
  const [selectedCities, setSelectedCities] = useState<string[]>(["all"]);

  const [mrList, setMrList] = useState<MR[]>([]);
  const [doctorList, setDoctorList] = useState<Doctor[]>([]);
  const [apiStates, setApiStates] = useState<string[]>([]);
  const [apiCities, setApiCities] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [history, setHistory] = useState<NotificationItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  const loadInitialData = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId ?? 0;

    setIsLoadingHistory(true);
    try {
      const fail = <T,>(empty: T) => (err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load data.");
        return empty;
      };
      const [mrsRes, drsRes, statesRes, historyRes] = await Promise.all([
        fetchMRsList(adminId).catch(fail({ data: [] })),
        fetchDoctorsList(adminId).catch(fail({ data: [] })),
        fetchStatesList().catch(fail({ states: [] as string[] })),
        fetchNotificationsList(adminId).catch(fail({ data: [] })),
      ]);

      setMrList(mrsRes.data || []);
      setDoctorList(drsRes.data || []);
      if (statesRes && Array.isArray(statesRes.states) && statesRes.states.length > 0) {
        setApiStates(statesRes.states);
      }
      setHistory(historyRes.data || []);
    } catch {
      // Fallback handled
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Fetch Cities dynamically via API when selected states change
  useEffect(() => {
    let isMounted = true;
    const loadCities = async () => {
      let statesToFetch = selectedStates;

      if (selectedStates.includes("all") || selectedStates.length === 0) {
        statesToFetch = apiStates.length > 0 ? apiStates : ["Goa", "Maharashtra"];
      }

      try {
        const results = await Promise.all(
          statesToFetch.map((st) => fetchCitiesByState(st).catch(() => null))
        );

        if (!isMounted) return;

        const citySet = new Set<string>();
        results.forEach((res) => {
          if (res && Array.isArray(res.cities)) {
            res.cities.forEach((c) => citySet.add(c));
          }
        });

        if (citySet.size > 0) {
          setApiCities(Array.from(citySet).sort());
        }
      } catch {
        // Ignore
      }
    };

    loadCities();

    return () => {
      isMounted = false;
    };
  }, [selectedStates, apiStates]);

  // Dynamic Cities based on selected States
  const availableStateOptions = useMemo(() => {
    const statesToUse = apiStates.length > 0 ? apiStates : ["Goa", "Maharashtra"];
    return statesToUse.map((state) => ({
      value: state,
      text: state,
    }));
  }, [apiStates]);

  const availableCityOptions = useMemo(() => {
    if (apiCities.length > 0) {
      return apiCities.map((city) => ({ value: city, text: city }));
    }

    if (selectedStates.includes("all") || selectedStates.length === 0) {
      const allCities = Array.from(
        new Set(Object.values(STATE_CITY_MAP).flat())
      ).sort();
      return allCities.map((city) => ({ value: city, text: city }));
    }

    const setOfCities = new Set<string>();
    selectedStates.forEach((st) => {
      const citiesInState = STATE_CITY_MAP[st] || [];
      citiesInState.forEach((c) => setOfCities.add(c));
    });

    return Array.from(setOfCities)
      .sort()
      .map((c) => ({ value: c, text: c }));
  }, [apiCities, selectedStates]);

  const mrOptions = useMemo(() => {
    return mrList.map((mr) => ({
      value: String(mr.id),
      text: mr.name,
    }));
  }, [mrList]);

  const doctorOptions = useMemo(() => {
    return doctorList.map((dr) => ({
      value: String(dr.id),
      text: dr.name,
    }));
  }, [doctorList]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!title.trim()) {
      setError("Please fill in Notification Title.");
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId ?? 0;

    setIsSubmitting(true);

    try {
      const res = await sendNotification(
        {
          admin_id: adminId,
          title: title.trim(),
          module_name: moduleName,
          mrs: selectedMRs,
          doctors: selectedDoctors,
          states: selectedStates,
          cities: selectedCities,
        }
      );

      const msg = res.recipient_count !== undefined
        ? `${res.message || "Notifications sent successfully"} (${res.recipient_count} recipients)`
        : res.message || "Notifications sent successfully";

      setSuccessMsg(msg);
      setTitle("");
      setModuleName("Doctor");
      setSelectedMRs(["all"]);
      setSelectedDoctors(["all"]);
      setSelectedStates(["all"]);
      setSelectedCities(["all"]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send notification."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Notifications"
      listHref="/send-notification"
      entityName=""
      entityHref="/send-notification"
      pageTitle="Send Notification"
      cancelHref="/"
      formId={FORM_ID}
      hideEntityBreadcrumb
      isSubmitting={isSubmitting}
      showFooterActions
      submitLabel="Send Notification"
      submittingLabel="Sending..."
      onSubmit={handleSubmit}
      error={
        error ? (
          <div className="pt-0">
            <Alert variant="error" title="Error" message={error} />
          </div>
        ) : undefined
      }
    >
      {successMsg && (
        <div className="pt-0">
          <Alert variant="success" title="Success" message={successMsg} />
        </div>
      )}

      <div className="pb-36">
        <AdminEditFormSection hideTitle>
        <AdminEditFormSubSection
          hideTitle
          onClear={() => {
            setTitle("");
            setModuleName("Doctor");
            setSelectedMRs(["all"]);
            setSelectedDoctors(["all"]);
            setSelectedStates(["all"]);
            setSelectedCities(["all"]);
            setError("");
            setSuccessMsg("");
          }}
        >
          <AdminEditFormField label="Notification Title" required>
            <Input
              type="text"
              placeholder="Enter Notification Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Module Name" required>
            <Select
              options={[
                { value: "Doctor", label: "Doctor" },
                { value: "MR", label: "MR (Medical Representative)" },
                { value: "Activities", label: "Activities" },
                { value: "News", label: "News" },
                { value: "Jobs", label: "Jobs" },
                { value: "Promotional", label: "Promotional" },
                { value: "General Announcement", label: "General Announcement" },
              ]}
              placeholder="Select Module"
              defaultValue={moduleName}
              onChange={setModuleName}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Select MRs">
            <CustomMultiSelect
              label=""
              placeholder="Select MRs"
              allOptionLabel="All MRs"
              options={mrOptions}
              selectedValues={selectedMRs}
              onChange={setSelectedMRs}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Select Doctors">
            <CustomMultiSelect
              label=""
              placeholder="Select Doctors"
              allOptionLabel="All Doctors"
              options={doctorOptions}
              selectedValues={selectedDoctors}
              onChange={setSelectedDoctors}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Select State">
            <CustomMultiSelect
              label=""
              placeholder="Select State"
              allOptionLabel="All States"
              options={availableStateOptions}
              selectedValues={selectedStates}
              onChange={setSelectedStates}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Select City (Dependent on State)">
            <CustomMultiSelect
              label=""
              placeholder="Select City"
              allOptionLabel="All Cities"
              options={availableCityOptions}
              selectedValues={selectedCities}
              onChange={setSelectedCities}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
        </AdminEditFormSection>
      </div>
    </AdminEditFormLayout>
  );
}
