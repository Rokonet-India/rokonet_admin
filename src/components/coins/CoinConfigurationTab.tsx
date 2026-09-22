"use client";

import {
  CoinConfigItem,
  CoinConfiguration,
  DoctorFeatureRatio,
  MrFeatureRatio,
} from "@/types/coins";
import {
  updateDoctorFeatureRatioApi,
  updateJoiningCoinsApi,
  updateMrFeatureRatioApi,
  updateReferralCoinsApi,
} from "@/services/coinService";
import React, { useEffect, useState } from "react";

interface MrFeatureRatioState {
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
  updated_at?: string | null;
}

interface DoctorFeatureRatioState {
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
  updated_at?: string | null;
}

const MR_FEATURE_CONFIGS: Array<{
  key: keyof CoinConfiguration["mrFeatures"];
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  iconBg: string;
  unit: string;
}> = [
  {
    key: "digitalReminder",
    slug: "digital_reminder",
    title: "Digital Reminder",
    subtitle: "Automated & manual MR visit reminders",
    icon: "fa-solid fa-bell",
    iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    unit: "reminders/mo",
  },
  {
    key: "jobs",
    slug: "job",
    title: "MR Jobs",
    subtitle: "Job vacancy applications & direct resume submits",
    icon: "fa-solid fa-briefcase",
    iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    unit: "applications/mo",
  },
  {
    key: "samples",
    slug: "sample",
    title: "Product Samples",
    subtitle: "Drug & promotional sample delivery requests",
    icon: "fa-solid fa-box",
    iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    unit: "requests/mo",
  },
  {
    key: "tourPlan",
    slug: "tour_plan",
    title: "Tour Plan",
    subtitle: "Monthly territory & doctor route submissions",
    icon: "fa-solid fa-route",
    iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    unit: "plans/mo",
  },
];

const DOCTOR_FEATURE_CONFIGS: Array<{
  key: keyof CoinConfiguration["doctorFeatures"];
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  iconBg: string;
  unit: string;
}> = [
  {
    key: "doctorRequirement",
    slug: "doctor_requirement",
    title: "Doctor Requirement",
    subtitle: "Product inquiries, equipment & medical sample needs",
    icon: "fa-solid fa-clipboard-list",
    iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    unit: "posts/mo",
  },
  {
    key: "jobs",
    slug: "job",
    title: "Doctor Job Openings",
    subtitle: "Clinic assistant, nurse & staff recruitment listings",
    icon: "fa-solid fa-hospital-user",
    iconBg: "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
    unit: "postings/mo",
  },
];

interface CoinConfigurationTabProps {
  initialConfig: CoinConfiguration;
  mrFeatureRatios?: MrFeatureRatio[];
  doctorFeatureRatios?: DoctorFeatureRatio[];
  onSave: (updatedConfig: CoinConfiguration) => void;
  onReset?: () => void;
  onJoiningConfigUpdated?: (configItems: CoinConfigItem[]) => void;
  onReferralConfigUpdated?: (configItems: CoinConfigItem[]) => void;
  onMrFeatureRatioUpdated?: (ratio: MrFeatureRatio) => void;
  onDoctorFeatureRatioUpdated?: (ratio: DoctorFeatureRatio) => void;
}

export default function CoinConfigurationTab({
  initialConfig,
  mrFeatureRatios,
  doctorFeatureRatios,
  onSave,
  onReset,
  onJoiningConfigUpdated,
  onReferralConfigUpdated,
  onMrFeatureRatioUpdated,
  onDoctorFeatureRatioUpdated,
}: CoinConfigurationTabProps) {
  const [formData, setFormData] = useState<CoinConfiguration>(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingJoining, setIsSavingJoining] = useState(false);
  const [isSavingReferral, setIsSavingReferral] = useState(false);
  const [savingMrFeature, setSavingMrFeature] = useState<string | null>(null);
  const [isSavingAllMrFeatures, setIsSavingAllMrFeatures] = useState(false);
  const [savingDoctorFeature, setSavingDoctorFeature] = useState<string | null>(
    null
  );
  const [isSavingAllDoctorFeatures, setIsSavingAllDoctorFeatures] =
    useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successToastMessage, setSuccessToastMessage] = useState(
    "Configuration saved successfully."
  );
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Doctor Feature Ratio State
  const [doctorRatios, setDoctorRatios] = useState<
    Record<string, DoctorFeatureRatioState>
  >(() => {
    const initial: Record<string, DoctorFeatureRatioState> = {
      doctor_requirement: {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      },
      job: {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      },
    };
    if (doctorFeatureRatios && doctorFeatureRatios.length > 0) {
      doctorFeatureRatios.forEach((r) => {
        initial[r.feature] = {
          coins_required: r.coins_required,
          additional_limits: r.additional_limits,
          is_active: r.is_active,
          updated_at: r.updated_at,
        };
      });
    }
    return initial;
  });

  // MR Feature Ratio State
  const [mrRatios, setMrRatios] = useState<Record<string, MrFeatureRatioState>>(() => {
    const initial: Record<string, MrFeatureRatioState> = {
      digital_reminder: {
        coins_required: 2,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      },
      job: {
        coins_required: 1,
        additional_limits: 2,
        is_active: true,
        updated_at: null,
      },
      sample: {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      },
      tour_plan: {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      },
    };
    if (mrFeatureRatios && mrFeatureRatios.length > 0) {
      mrFeatureRatios.forEach((r) => {
        initial[r.feature] = {
          coins_required: r.coins_required,
          additional_limits: r.additional_limits,
          is_active: r.is_active,
          updated_at: r.updated_at,
        };
      });
    }
    return initial;
  });

  // Sync state if initialConfig changes externally
  React.useEffect(() => {
    setFormData(initialConfig);
  }, [initialConfig]);

  // Sync MR ratios if mrFeatureRatios prop changes
  React.useEffect(() => {
    if (mrFeatureRatios && mrFeatureRatios.length > 0) {
      setMrRatios((prev) => {
        const next = { ...prev };
        mrFeatureRatios.forEach((r) => {
          next[r.feature] = {
            coins_required: r.coins_required,
            additional_limits: r.additional_limits,
            is_active: r.is_active,
            updated_at: r.updated_at,
          };
        });
        return next;
      });
    }
  }, [mrFeatureRatios]);

  const handleMrRatioChange = (
    featureSlug: string,
    field: "coins_required" | "additional_limits",
    value: string
  ) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setMrRatios((prev) => ({
      ...prev,
      [featureSlug]: {
        ...(prev[featureSlug] || {
          coins_required: 1,
          additional_limits: 1,
          is_active: true,
          updated_at: null,
        }),
        [field]: num,
      },
    }));
  };

  const handleToggleMrFeatureActive = (featureSlug: string) => {
    setMrRatios((prev) => {
      const current = prev[featureSlug] || {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      };
      return {
        ...prev,
        [featureSlug]: {
          ...current,
          is_active: !current.is_active,
        },
      };
    });
  };

  const handleSaveMrFeature = async (
    featureKey: keyof CoinConfiguration["mrFeatures"],
    featureSlug: string
  ) => {
    setSavingMrFeature(featureSlug);
    setErrorMessage(null);
    try {
      const currentRatio = mrRatios[featureSlug] || {
        coins_required: formData.mrFeatures[featureKey].coinCost,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      };

      const res = await updateMrFeatureRatioApi(featureSlug, {
        coins_required: currentRatio.coins_required,
        additional_limits: currentRatio.additional_limits,
        is_active: currentRatio.is_active,
      });

      if (res.ratio) {
        setMrRatios((prev) => ({
          ...prev,
          [featureSlug]: {
            coins_required: res.ratio!.coins_required,
            additional_limits: res.ratio!.additional_limits,
            is_active: res.ratio!.is_active,
            updated_at: res.ratio!.updated_at,
          },
        }));
        onMrFeatureRatioUpdated?.(res.ratio);
      }

      setFormData((prev) => ({
        ...prev,
        mrFeatures: {
          ...prev.mrFeatures,
          [featureKey]: {
            ...prev.mrFeatures[featureKey],
            coinCost: currentRatio.coins_required,
          },
        },
      }));

      setSuccessToastMessage(
        res.message ||
          `MR '${featureSlug}' ratio updated: ${currentRatio.coins_required} coin(s) = ${currentRatio.additional_limits} limit(s).`
      );
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to update MR '${featureSlug}' ratio.`;
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setSavingMrFeature(null);
    }
  };

  const handleSaveAllMrFeatures = async () => {
    setIsSavingAllMrFeatures(true);
    setErrorMessage(null);
    try {
      const results = await Promise.allSettled(
        MR_FEATURE_CONFIGS.map(async ({ key, slug }) => {
          const ratio = mrRatios[slug] || {
            coins_required: formData.mrFeatures[key].coinCost,
            additional_limits: 1,
            is_active: true,
            updated_at: null,
          };
          const res = await updateMrFeatureRatioApi(slug, {
            coins_required: ratio.coins_required,
            additional_limits: ratio.additional_limits,
            is_active: ratio.is_active,
          });
          if (res.ratio) {
            onMrFeatureRatioUpdated?.(res.ratio);
          }
          return res;
        })
      );

      const fulfilled = results.filter((r) => r.status === "fulfilled").length;
      if (fulfilled > 0) {
        setSuccessToastMessage(
          `Successfully updated ${fulfilled} MR feature rules.`
        );
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 4000);
      } else {
        throw new Error("Failed to update MR feature rules.");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update MR feature rules.";
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSavingAllMrFeatures(false);
    }
  };

  // Sync Doctor ratios if doctorFeatureRatios prop changes
  React.useEffect(() => {
    if (doctorFeatureRatios && doctorFeatureRatios.length > 0) {
      setDoctorRatios((prev) => {
        const next = { ...prev };
        doctorFeatureRatios.forEach((r) => {
          next[r.feature] = {
            coins_required: r.coins_required,
            additional_limits: r.additional_limits,
            is_active: r.is_active,
            updated_at: r.updated_at,
          };
        });
        return next;
      });
    }
  }, [doctorFeatureRatios]);

  const handleDoctorRatioChange = (
    featureSlug: string,
    field: "coins_required" | "additional_limits",
    value: string
  ) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setDoctorRatios((prev) => ({
      ...prev,
      [featureSlug]: {
        ...(prev[featureSlug] || {
          coins_required: 1,
          additional_limits: 1,
          is_active: true,
          updated_at: null,
        }),
        [field]: num,
      },
    }));
  };

  const handleToggleDoctorFeatureActive = (featureSlug: string) => {
    setDoctorRatios((prev) => {
      const current = prev[featureSlug] || {
        coins_required: 1,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      };
      return {
        ...prev,
        [featureSlug]: {
          ...current,
          is_active: !current.is_active,
        },
      };
    });
  };

  const handleSaveDoctorFeature = async (
    featureKey: keyof CoinConfiguration["doctorFeatures"],
    featureSlug: string
  ) => {
    setSavingDoctorFeature(featureSlug);
    setErrorMessage(null);
    try {
      const currentRatio = doctorRatios[featureSlug] || {
        coins_required: formData.doctorFeatures[featureKey].coinCost,
        additional_limits: 1,
        is_active: true,
        updated_at: null,
      };

      const res = await updateDoctorFeatureRatioApi(featureSlug, {
        coins_required: currentRatio.coins_required,
        additional_limits: currentRatio.additional_limits,
        is_active: currentRatio.is_active,
      });

      if (res.ratio) {
        setDoctorRatios((prev) => ({
          ...prev,
          [featureSlug]: {
            coins_required: res.ratio!.coins_required,
            additional_limits: res.ratio!.additional_limits,
            is_active: res.ratio!.is_active,
            updated_at: res.ratio!.updated_at,
          },
        }));
        onDoctorFeatureRatioUpdated?.(res.ratio);
      }

      setFormData((prev) => ({
        ...prev,
        doctorFeatures: {
          ...prev.doctorFeatures,
          [featureKey]: {
            ...prev.doctorFeatures[featureKey],
            coinCost: currentRatio.coins_required,
          },
        },
      }));

      setSuccessToastMessage(
        res.message ||
          `Doctor '${featureSlug}' ratio updated: ${currentRatio.coins_required} coin(s) = ${currentRatio.additional_limits} limit(s).`
      );
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to update Doctor '${featureSlug}' ratio.`;
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setSavingDoctorFeature(null);
    }
  };

  const handleSaveAllDoctorFeatures = async () => {
    setIsSavingAllDoctorFeatures(true);
    setErrorMessage(null);
    try {
      const results = await Promise.allSettled(
        DOCTOR_FEATURE_CONFIGS.map(async ({ key, slug }) => {
          const ratio = doctorRatios[slug] || {
            coins_required: formData.doctorFeatures[key].coinCost,
            additional_limits: 1,
            is_active: true,
            updated_at: null,
          };
          const res = await updateDoctorFeatureRatioApi(slug, {
            coins_required: ratio.coins_required,
            additional_limits: ratio.additional_limits,
            is_active: ratio.is_active,
          });
          if (res.ratio) {
            onDoctorFeatureRatioUpdated?.(res.ratio);
          }
          return res;
        })
      );

      const fulfilled = results.filter((r) => r.status === "fulfilled").length;
      if (fulfilled > 0) {
        setSuccessToastMessage(
          `Successfully updated ${fulfilled} Doctor feature rules.`
        );
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 4000);
      } else {
        throw new Error("Failed to update Doctor feature rules.");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update Doctor feature rules.";
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSavingAllDoctorFeatures(false);
    }
  };

  const handleNumberChange = (
    field: keyof Omit<
      CoinConfiguration,
      "mrFeatures" | "doctorFeatures" | "lastUpdated"
    >,
    value: string
  ) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setFormData((prev) => ({
      ...prev,
      [field]: num,
    }));
  };

  const handleMRFeatureChange = (
    featureKey: keyof CoinConfiguration["mrFeatures"],
    field: "limit" | "coinCost",
    value: string
  ) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setFormData((prev) => ({
      ...prev,
      mrFeatures: {
        ...prev.mrFeatures,
        [featureKey]: {
          ...prev.mrFeatures[featureKey],
          [field]: num,
        },
      },
    }));
  };

  const handleDoctorFeatureChange = (
    featureKey: keyof CoinConfiguration["doctorFeatures"],
    field: "limit" | "coinCost",
    value: string
  ) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setFormData((prev) => ({
      ...prev,
      doctorFeatures: {
        ...prev.doctorFeatures,
        [featureKey]: {
          ...prev.doctorFeatures[featureKey],
          [field]: num,
        },
      },
    }));
  };

  const handleUpdateJoiningRewards = async () => {
    setIsSavingJoining(true);
    setErrorMessage(null);
    try {
      const res = await updateJoiningCoinsApi({
        mr_joining_coins: formData.mrJoiningCoins,
        doctor_joining_coins: formData.doctorJoiningCoins,
      });

      if (res && res.config && Array.isArray(res.config) && res.config.length > 0) {
        onJoiningConfigUpdated?.(res.config);
      }

      onSave({
        ...formData,
        mrJoiningCoins: formData.mrJoiningCoins,
        doctorJoiningCoins: formData.doctorJoiningCoins,
      });

      setSuccessToastMessage(
        res?.message || "Joining coin configuration updated successfully."
      );
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update joining coin configuration.";
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSavingJoining(false);
    }
  };

  const handleUpdateReferralRewards = async () => {
    setIsSavingReferral(true);
    setErrorMessage(null);
    try {
      const res = await updateReferralCoinsApi({
        mr_referral_reward: formData.mrReferralReward,
        doctor_referral_reward: formData.doctorReferralReward,
      });

      if (res && res.config && Array.isArray(res.config) && res.config.length > 0) {
        onReferralConfigUpdated?.(res.config);
      }

      onSave({
        ...formData,
        mrReferralReward: formData.mrReferralReward,
        doctorReferralReward: formData.doctorReferralReward,
      });

      setSuccessToastMessage(
        res?.message || "Referral reward configuration updated successfully."
      );
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update referral reward configuration.";
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSavingReferral(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      try {
        const [joiningRes, referralRes] = await Promise.allSettled([
          updateJoiningCoinsApi({
            mr_joining_coins: formData.mrJoiningCoins,
            doctor_joining_coins: formData.doctorJoiningCoins,
          }),
          updateReferralCoinsApi({
            mr_referral_reward: formData.mrReferralReward,
            doctor_referral_reward: formData.doctorReferralReward,
          }),
        ]);

        if (
          joiningRes.status === "fulfilled" &&
          joiningRes.value?.config &&
          Array.isArray(joiningRes.value.config) &&
          joiningRes.value.config.length > 0
        ) {
          onJoiningConfigUpdated?.(joiningRes.value.config);
        }

        if (
          referralRes.status === "fulfilled" &&
          referralRes.value?.config &&
          Array.isArray(referralRes.value.config) &&
          referralRes.value.config.length > 0
        ) {
          onReferralConfigUpdated?.(referralRes.value.config);
        }

        // Also save MR feature ratios via API
        await Promise.allSettled(
          MR_FEATURE_CONFIGS.map(async ({ key, slug }) => {
            const ratio = mrRatios[slug] || {
              coins_required: formData.mrFeatures[key].coinCost,
              additional_limits: 1,
              is_active: true,
              updated_at: null,
            };
            const res = await updateMrFeatureRatioApi(slug, {
              coins_required: ratio.coins_required,
              additional_limits: ratio.additional_limits,
              is_active: ratio.is_active,
            });
            if (res.ratio) {
              onMrFeatureRatioUpdated?.(res.ratio);
            }
            return res;
          })
        );

        // Also save Doctor feature ratios via API
        await Promise.allSettled(
          DOCTOR_FEATURE_CONFIGS.map(async ({ key, slug }) => {
            const ratio = doctorRatios[slug] || {
              coins_required: formData.doctorFeatures[key].coinCost,
              additional_limits: 1,
              is_active: true,
              updated_at: null,
            };
            const res = await updateDoctorFeatureRatioApi(slug, {
              coins_required: ratio.coins_required,
              additional_limits: ratio.additional_limits,
              is_active: ratio.is_active,
            });
            if (res.ratio) {
              onDoctorFeatureRatioUpdated?.(res.ratio);
            }
            return res;
          })
        );
      } catch (apiErr) {
        console.warn(
          "Coin API update failed, saving other configuration locally:",
          apiErr
        );
      }

      onSave(formData);
      setSuccessToastMessage(
        "MR and Doctor rewards and feature limits have been successfully updated."
      );
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save configuration";
      setErrorMessage(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification - Success */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-99999 flex items-center gap-3 rounded-xl border border-success-500/30 bg-white p-4 shadow-xl dark:bg-gray-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-500 text-white">
            <i className="fa-solid fa-check text-base" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Success
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {successToastMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSuccessToast(false)}
            className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>
      )}

      {/* Toast Notification - Error */}
      {showErrorToast && (
        <div className="fixed bottom-6 right-6 z-99999 flex items-center gap-3 rounded-xl border border-error-500/30 bg-white p-4 shadow-xl dark:bg-gray-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-error-500 text-white">
            <i className="fa-solid fa-circle-exclamation text-base" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Update Error
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {errorMessage || "Failed to communicate with coin configuration API."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowErrorToast(false)}
            className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>
      )}

      {/* Intro Header & Action Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
            Coin Configuration
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
            Configure separate Joining and Referral Rewards for MR & Doctor, and Feature Consumption Limits.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {isSaving ? (
              <>
                <i className="fa-solid fa-spinner animate-spin text-xs" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-check text-xs" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Joining Rewards & Referral Rewards (Separate inputs for MR & Doctor) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Joining Rewards */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <i className="fa-solid fa-user-plus text-base" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Joining Rewards
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Separate welcome coins awarded upon registration
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUpdateJoiningRewards}
                disabled={isSavingJoining}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {isSavingJoining ? (
                  <i className="fa-solid fa-spinner fa-spin text-xs" />
                ) : (
                  <i className="fa-solid fa-check text-xs" />
                )}
                <span>{isSavingJoining ? "Saving..." : "Save"}</span>
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Separate MR Joining Reward */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 dark:border-blue-900/30 dark:bg-blue-500/5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="mrJoiningCoins"
                    className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-white"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                      <i className="fa-solid fa-users text-xs" />
                    </span>
                    <span>MR Joining Reward</span>
                  </label>
                  <span className="rounded-sm bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                    MR Only
                  </span>
                </div>

                <div className="relative mt-2">
                  <input
                    id="mrJoiningCoins"
                    type="number"
                    min="0"
                    value={formData.mrJoiningCoins}
                    onChange={(e) =>
                      handleNumberChange("mrJoiningCoins", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 pr-16 text-sm font-bold text-gray-900 focus:border-brand-500 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Coins
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                  Coins credited to a new MR immediately upon registration and onboarding.
                </p>
              </div>

              {/* Separate Doctor Joining Reward */}
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 dark:border-emerald-900/30 dark:bg-emerald-500/5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="doctorJoiningCoins"
                    className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-white"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                      <i className="fa-solid fa-user-doctor text-xs" />
                    </span>
                    <span>Doctor Joining Reward</span>
                  </label>
                  <span className="rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Doctor
                  </span>
                </div>

                <div className="relative mt-2">
                  <input
                    id="doctorJoiningCoins"
                    type="number"
                    min="0"
                    value={formData.doctorJoiningCoins}
                    onChange={(e) =>
                      handleNumberChange("doctorJoiningCoins", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 pr-16 text-sm font-bold text-gray-900 focus:border-brand-500 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Coins
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                  Coins credited to a new Doctor immediately upon registration and verification.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Referral Rewards */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                  <i className="fa-solid fa-gift text-base" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Referral Rewards
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Separate bonuses awarded when referred users complete qualifying activity
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUpdateReferralRewards}
                disabled={isSavingReferral}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {isSavingReferral ? (
                  <i className="fa-solid fa-spinner fa-spin text-xs" />
                ) : (
                  <i className="fa-solid fa-check text-xs" />
                )}
                <span>{isSavingReferral ? "Saving..." : "Save"}</span>
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Separate MR Referral Reward */}
              <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4 dark:border-violet-900/30 dark:bg-violet-500/5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="mrReferralReward"
                    className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-white"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400">
                      <i className="fa-solid fa-share-nodes text-xs" />
                    </span>
                    <span>MR Referral Reward</span>
                  </label>
                  <span className="rounded-sm bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                    MR Referrer
                  </span>
                </div>

                <div className="relative mt-2">
                  <input
                    id="mrReferralReward"
                    type="number"
                    min="0"
                    value={formData.mrReferralReward}
                    onChange={(e) =>
                      handleNumberChange("mrReferralReward", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 pr-16 text-sm font-bold text-gray-900 focus:border-brand-500 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Coins
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                  Coins given to MR referrer on referred user first qualifying activity.
                </p>
              </div>

              {/* Separate Doctor Referral Reward */}
              <div className="rounded-xl border border-amber-100 bg-amber-50/30 p-4 dark:border-amber-900/30 dark:bg-amber-500/5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="doctorReferralReward"
                    className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-white"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
                      <i className="fa-solid fa-gift text-xs" />
                    </span>
                    <span>Doctor Referral Reward</span>
                  </label>
                  <span className="rounded-sm bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    Doctor Referrer
                  </span>
                </div>

                <div className="relative mt-2">
                  <input
                    id="doctorReferralReward"
                    type="number"
                    min="0"
                    value={formData.doctorReferralReward}
                    onChange={(e) =>
                      handleNumberChange("doctorReferralReward", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 pr-16 text-sm font-bold text-gray-900 focus:border-brand-500 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Coins
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                  Coins given to Doctor referrer on referred user first qualifying activity.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: MR Feature Limits & Coin Rules */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <i className="fa-solid fa-sliders text-base" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  MR Feature Limits & Coin Rules
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Configure coins required, additional limit quotas, and status for MR features
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveAllMrFeatures}
              disabled={isSavingAllMrFeatures}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isSavingAllMrFeatures ? (
                <i className="fa-solid fa-spinner fa-spin text-xs" />
              ) : (
                <i className="fa-solid fa-check text-xs" />
              )}
              <span>{isSavingAllMrFeatures ? "Saving All..." : "Save All"}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {MR_FEATURE_CONFIGS.map((item) => {
              const ratio = mrRatios[item.slug] || {
                coins_required: formData.mrFeatures[item.key].coinCost,
                additional_limits: 1,
                is_active: true,
                updated_at: null,
              };
              const isSavingThis = savingMrFeature === item.slug;

              return (
                <div
                  key={item.slug}
                  className="rounded-xl border border-gray-200/80 bg-gray-50/40 p-4 transition-colors hover:border-gray-300 dark:border-gray-800 dark:bg-white/[0.02] dark:hover:border-gray-700"
                >
                  {/* Top Bar: Icon, Title, Status Toggle & Green Save Button */}
                  <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3 dark:border-gray-800">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                      >
                        <i className={`${item.icon} text-sm`} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                            {item.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleToggleMrFeatureActive(item.slug)}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                              ratio.is_active
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                            title="Click to toggle active status"
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                ratio.is_active ? "bg-emerald-500" : "bg-gray-400"
                              }`}
                            />
                            {ratio.is_active ? "Active" : "Inactive"}
                          </button>
                        </div>
                        <span className="text-[10px] text-gray-500 line-clamp-1 dark:text-gray-400">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveMrFeature(item.key, item.slug)}
                      disabled={isSavingThis}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500 shrink-0"
                    >
                      {isSavingThis ? (
                        <i className="fa-solid fa-spinner fa-spin text-xs" />
                      ) : (
                        <i className="fa-solid fa-check text-xs" />
                      )}
                      <span>{isSavingThis ? "Saving..." : "Save"}</span>
                    </button>
                  </div>

                  {/* 3-Column Inputs Grid: Coins Required, Additional Limits, Monthly Free Limit */}
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {/* 1. Coins Required (API: coins_required) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Coins Required
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          value={ratio.coins_required}
                          onChange={(e) =>
                            handleMrRatioChange(
                              item.slug,
                              "coins_required",
                              e.target.value
                            )
                          }
                          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 pr-11 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400">
                          Coins
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">cost per quota</span>
                    </div>

                    {/* 2. Additional Limits (API: additional_limits) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Additional Limits
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          value={ratio.additional_limits}
                          onChange={(e) =>
                            handleMrRatioChange(
                              item.slug,
                              "additional_limits",
                              e.target.value
                            )
                          }
                          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 pr-10 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400">
                          Slots
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">limits granted</span>
                    </div>

                    {/* 3. Monthly Free Limit (formData.mrFeatures) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Monthly Free Limit
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.mrFeatures[item.key].limit}
                        onChange={(e) =>
                          handleMRFeatureChange(
                            item.key,
                            "limit",
                            e.target.value
                          )
                        }
                        className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                      <span className="text-[10px] text-gray-400">{item.unit}</span>
                    </div>
                  </div>

                  {/* Ratio summary rule and updated_at */}
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] text-gray-500 dark:border-gray-800 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">
                        Rule Ratio:
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                        <i className="fa-solid fa-coins text-[9px]" />
                        {ratio.coins_required} Coin(s) = +{ratio.additional_limits} Limit(s)
                      </span>
                    </div>

                    {ratio.updated_at && (
                      <span className="flex items-center gap-1 text-[10px] text-gray-400">
                        <i className="fa-regular fa-clock text-[9px]" />
                        <span>Updated: {ratio.updated_at}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Doctor Feature Limits & Coin Rules */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <i className="fa-solid fa-stethoscope text-base" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  Doctor Feature Limits & Coin Rules
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Configure coins required, additional limit quotas, and status for Doctor features
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveAllDoctorFeatures}
              disabled={isSavingAllDoctorFeatures}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isSavingAllDoctorFeatures ? (
                <i className="fa-solid fa-spinner fa-spin text-xs" />
              ) : (
                <i className="fa-solid fa-check text-xs" />
              )}
              <span>{isSavingAllDoctorFeatures ? "Saving All..." : "Save All"}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {DOCTOR_FEATURE_CONFIGS.map((item) => {
              const ratio = doctorRatios[item.slug] || {
                coins_required: formData.doctorFeatures[item.key].coinCost,
                additional_limits: 1,
                is_active: true,
                updated_at: null,
              };
              const isSavingThis = savingDoctorFeature === item.slug;

              return (
                <div
                  key={item.slug}
                  className="rounded-xl border border-gray-200/80 bg-gray-50/40 p-4 transition-colors hover:border-gray-300 dark:border-gray-800 dark:bg-white/[0.02] dark:hover:border-gray-700"
                >
                  {/* Top Bar: Icon, Title, Status Toggle & Green Save Button */}
                  <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3 dark:border-gray-800">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                      >
                        <i className={`${item.icon} text-sm`} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                            {item.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleDoctorFeatureActive(item.slug)
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                              ratio.is_active
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                            title="Click to toggle active status"
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                ratio.is_active
                                  ? "bg-emerald-500"
                                  : "bg-gray-400"
                              }`}
                            />
                            {ratio.is_active ? "Active" : "Inactive"}
                          </button>
                        </div>
                        <span className="text-[10px] text-gray-500 line-clamp-1 dark:text-gray-400">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveDoctorFeature(item.key, item.slug)}
                      disabled={isSavingThis}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500 shrink-0"
                    >
                      {isSavingThis ? (
                        <i className="fa-solid fa-spinner fa-spin text-xs" />
                      ) : (
                        <i className="fa-solid fa-check text-xs" />
                      )}
                      <span>{isSavingThis ? "Saving..." : "Save"}</span>
                    </button>
                  </div>

                  {/* 3-Column Inputs Grid: Coins Required, Additional Limits, Monthly Free Limit */}
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {/* 1. Coins Required (API: coins_required) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Coins Required
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          value={ratio.coins_required}
                          onChange={(e) =>
                            handleDoctorRatioChange(
                              item.slug,
                              "coins_required",
                              e.target.value
                            )
                          }
                          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 pr-11 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400">
                          Coins
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">cost per quota</span>
                    </div>

                    {/* 2. Additional Limits (API: additional_limits) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Additional Limits
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          value={ratio.additional_limits}
                          onChange={(e) =>
                            handleDoctorRatioChange(
                              item.slug,
                              "additional_limits",
                              e.target.value
                            )
                          }
                          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 pr-10 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400">
                          Slots
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">limits granted</span>
                    </div>

                    {/* 3. Monthly Free Limit (formData.doctorFeatures) */}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-gray-700 dark:text-gray-300">
                        Monthly Free Limit
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.doctorFeatures[item.key].limit}
                        onChange={(e) =>
                          handleDoctorFeatureChange(
                            item.key,
                            "limit",
                            e.target.value
                          )
                        }
                        className="h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                      <span className="text-[10px] text-gray-400">{item.unit}</span>
                    </div>
                  </div>

                  {/* Ratio summary rule and updated_at */}
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] text-gray-500 dark:border-gray-800 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">
                        Rule Ratio:
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                        <i className="fa-solid fa-coins text-[9px]" />
                        {ratio.coins_required} Coin(s) = +{ratio.additional_limits} Limit(s)
                      </span>
                    </div>

                    {ratio.updated_at && (
                      <span className="flex items-center gap-1 text-[10px] text-gray-400">
                        <i className="fa-regular fa-clock text-[9px]" />
                        <span>Updated: {ratio.updated_at}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {isSaving ? (
              <>
                <i className="fa-solid fa-spinner animate-spin text-xs" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-check text-xs" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
