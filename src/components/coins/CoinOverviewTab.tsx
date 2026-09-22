"use client";

import Badge from "@/components/ui/badge/Badge";
import {
  CoinConfigItem,
  CoinConfiguration,
  DoctorFeatureRatio,
  MrFeatureRatio,
} from "@/types/coins";
import React, { useMemo } from "react";

const MR_FEATURE_DEFINITIONS: Record<
  string,
  {
    label: string;
    iconClass: string;
    iconBg: string;
    iconColor: string;
    unit: string;
    description: string;
  }
> = {
  digital_reminder: {
    label: "Digital Reminder",
    iconClass: "fa-solid fa-bell",
    iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    iconColor: "text-blue-600 dark:text-blue-400",
    unit: "reminders",
    description: "Automated & manual MR visit reminders",
  },
  job: {
    label: "MR Jobs",
    iconClass: "fa-solid fa-briefcase",
    iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    unit: "applications",
    description: "Job vacancy applications & direct resume submits",
  },
  sample: {
    label: "Product Samples",
    iconClass: "fa-solid fa-box",
    iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    iconColor: "text-amber-600 dark:text-amber-400",
    unit: "sample requests",
    description: "Drug & promotional sample delivery requests",
  },
  tour_plan: {
    label: "Tour Plan",
    iconClass: "fa-solid fa-route",
    iconBg: "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
    iconColor: "text-purple-600 dark:text-purple-400",
    unit: "plans",
    description: "Monthly territory & doctor route submissions",
  },
};

const DOCTOR_FEATURE_DEFINITIONS: Record<
  string,
  {
    label: string;
    iconClass: string;
    iconBg: string;
    iconColor: string;
    unit: string;
    description: string;
  }
> = {
  doctor_requirement: {
    label: "Doctor Requirement",
    iconClass: "fa-solid fa-clipboard-list",
    iconBg:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    unit: "posts",
    description: "Clinic & medical product requirements",
  },
  job: {
    label: "Doctor Job Openings",
    iconClass: "fa-solid fa-hospital-user",
    iconBg:
      "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
    iconColor: "text-teal-600 dark:text-teal-400",
    unit: "postings",
    description: "Hospital/clinic staff job recruitments",
  },
};

interface CoinOverviewTabProps {
  config: CoinConfiguration;
  configItems: CoinConfigItem[];
  mrFeatureRatios?: MrFeatureRatio[];
  doctorFeatureRatios?: DoctorFeatureRatio[];
  isLoadingApi?: boolean;
  isLoadingMrFeatures?: boolean;
  isLoadingDoctorFeatures?: boolean;
  apiError?: string | null;
  apiSyncTime?: string;
  onRefreshApi?: () => void;
}

interface MetricCardProps {
  apiKey: string;
  title: string;
  value: string | number;
  unit?: string;
  description: string;
  updatedAt?: string;
  roleBadge: {
    label: string;
    color: "primary" | "success" | "warning" | "info" | "dark" | "light";
  };
  iconClass: string;
  iconBg: string;
  iconColor: string;
  borderColor: string;
  isLoading?: boolean;
}

function MetricCard({
  apiKey,
  title,
  value,
  unit,
  description,
  updatedAt,
  roleBadge,
  iconClass,
  iconBg,
  iconColor,
  borderColor,
  isLoading = false,
}: MetricCardProps) {
  return (
    <div
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-white/[0.03] ${borderColor}`}
    >
      {/* Top row with icon, title, and role badge */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${iconBg} ${iconColor}`}
          >
            <i className={`${iconClass} text-xl`} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge size="sm" color={roleBadge.color}>
              {roleBadge.label}
            </Badge>
            <span className="font-mono text-[9px] text-gray-400 dark:text-gray-500">
              {apiKey}
            </span>
          </div>
        </div>

        <div className="mt-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <div className="mt-1.5 flex items-baseline gap-2">
            {isLoading ? (
              <div className="h-8 w-20 animate-pulse rounded-md bg-gray-200 dark:bg-gray-700" />
            ) : (
              <span className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                {value}
              </span>
            )}
            {unit && (
              <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                {unit}
              </span>
            )}
          </div>

          <p
            className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400 line-clamp-2"
            title={description}
          >
            {description}
          </p>
        </div>
      </div>

      {/* Bottom row with API updated_at timestamp */}
      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
        {updatedAt ? (
          <span
            className="inline-flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500"
            title={`API updated_at: ${updatedAt}`}
          >
            <i className="fa-regular fa-clock text-[9px]" />
            <span className="truncate max-w-[140px]">{updatedAt}</span>
          </span>
        ) : (
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            Rule active
          </span>
        )}

        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Active
        </span>
      </div>
    </div>
  );
}

export default function CoinOverviewTab({
  config,
  configItems,
  mrFeatureRatios = [],
  doctorFeatureRatios = [],
  isLoadingApi = false,
  isLoadingMrFeatures = false,
  isLoadingDoctorFeatures = false,
  apiError = null,
  apiSyncTime,
  onRefreshApi,
}: CoinOverviewTabProps) {
  // Build a quick lookup dictionary by key from the API config array
  const configMap = useMemo(() => {
    const map: Record<string, CoinConfigItem> = {};
    if (Array.isArray(configItems)) {
      configItems.forEach((item) => {
        map[item.key] = item;
      });
    }
    return map;
  }, [configItems]);

  // Extract items by key with fallback to config state
  const mrJoining = configMap["mr_joining_coins"];
  const doctorJoining = configMap["doctor_joining_coins"];
  const mrReferral = configMap["mr_referral_reward"];
  const doctorReferral = configMap["doctor_referral_reward"];
  const referralDays = configMap["referral_activity_days"];
  const coinsPerLimit = configMap["coins_per_limit"];
  const directTrial = configMap["direct_signup_trial_days"];

  return (
    <div className="space-y-6">
      {/* API Error Alert (if any) */}
      {apiError && (
        <div className="flex items-center justify-between rounded-xl border border-warning-500/30 bg-warning-50 p-4 text-xs text-warning-800 dark:bg-warning-500/10 dark:text-warning-300">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation text-base text-warning-600 dark:text-warning-400" />
            <span>{apiError}. Showing cached configuration values.</span>
          </div>
          {onRefreshApi && (
            <button
              type="button"
              onClick={onRefreshApi}
              className="font-bold underline hover:no-underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* 7 Required Overview Cards Populated by the API */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-500 text-white shadow-xs text-xs">
              <i className="fa-solid fa-coins" />
            </span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Primary Coin Incentives & Rules
            </h3>
          </div>
          {apiSyncTime && (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Last synced: {apiSyncTime}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* 1. MR Joining Coins */}
          <MetricCard
            apiKey="mr_joining_coins"
            title="MR Joining Coins"
            value={mrJoining ? mrJoining.value : config.mrJoiningCoins}
            unit="Coins"
            description={
              mrJoining?.description ||
              "Coins given to new MR at registration"
            }
            updatedAt={mrJoining?.updated_at}
            roleBadge={{ label: "MR Only", color: "primary" }}
            iconClass="fa-solid fa-users"
            iconBg="bg-blue-50 dark:bg-blue-500/15"
            iconColor="text-blue-600 dark:text-blue-400"
            borderColor="border-blue-200 dark:border-blue-900/40"
            isLoading={isLoadingApi}
          />

          {/* 2. Doctor Joining Coins */}
          <MetricCard
            apiKey="doctor_joining_coins"
            title="Doctor Joining Coins"
            value={doctorJoining ? doctorJoining.value : config.doctorJoiningCoins}
            unit="Coins"
            description={
              doctorJoining?.description ||
              "Coins given to new Doctor at registration"
            }
            updatedAt={doctorJoining?.updated_at}
            roleBadge={{ label: "Doctor", color: "success" }}
            iconClass="fa-solid fa-user-doctor"
            iconBg="bg-emerald-50 dark:bg-emerald-500/15"
            iconColor="text-emerald-600 dark:text-emerald-400"
            borderColor="border-emerald-200 dark:border-emerald-900/40"
            isLoading={isLoadingApi}
          />

          {/* 3. MR Referral Reward */}
          <MetricCard
            apiKey="mr_referral_reward"
            title="MR Referral Reward"
            value={mrReferral ? mrReferral.value : config.mrReferralReward}
            unit="Coins"
            description={
              mrReferral?.description ||
              "Coins given to MR referrer on referred user first activity"
            }
            updatedAt={mrReferral?.updated_at}
            roleBadge={{ label: "MR Referral", color: "info" }}
            iconClass="fa-solid fa-share-nodes"
            iconBg="bg-violet-50 dark:bg-violet-500/15"
            iconColor="text-violet-600 dark:text-violet-400"
            borderColor="border-violet-200 dark:border-violet-900/40"
            isLoading={isLoadingApi}
          />

          {/* 4. Doctor Referral Reward */}
          <MetricCard
            apiKey="doctor_referral_reward"
            title="Doctor Referral Reward"
            value={doctorReferral ? doctorReferral.value : config.doctorReferralReward}
            unit="Coins"
            description={
              doctorReferral?.description ||
              "Coins given to Doctor referrer on referred user first activity"
            }
            updatedAt={doctorReferral?.updated_at}
            roleBadge={{ label: "Doctor Referral", color: "warning" }}
            iconClass="fa-solid fa-gift"
            iconBg="bg-amber-50 dark:bg-amber-500/15"
            iconColor="text-amber-600 dark:text-amber-400"
            borderColor="border-amber-200 dark:border-amber-900/40"
            isLoading={isLoadingApi}
          />

          {/* 5. Referral Activity Days */}
          <MetricCard
            apiKey="referral_activity_days"
            title="Referral Activity Days"
            value={referralDays ? referralDays.value : config.referralActivityDays}
            unit="Days"
            description={
              referralDays?.description ||
              "Days window for referred user first qualifying activity"
            }
            updatedAt={referralDays?.updated_at}
            roleBadge={{ label: "System Rule", color: "dark" }}
            iconClass="fa-solid fa-calendar-check"
            iconBg="bg-rose-50 dark:bg-rose-500/15"
            iconColor="text-rose-600 dark:text-rose-400"
            borderColor="border-rose-200 dark:border-rose-900/40"
            isLoading={isLoadingApi}
          />

          {/* 6. Coins Per Limit */}
          <MetricCard
            apiKey="coins_per_limit"
            title="Coins Per Limit"
            value={coinsPerLimit ? coinsPerLimit.value : config.coinsPerLimit}
            unit="Coins/Slot"
            description={
              coinsPerLimit?.description ||
              "1 coin = 1 additional feature limit slot"
            }
            updatedAt={coinsPerLimit?.updated_at}
            roleBadge={{ label: "Multiplier", color: "warning" }}
            iconClass="fa-solid fa-coins"
            iconBg="bg-yellow-50 dark:bg-yellow-500/15"
            iconColor="text-yellow-600 dark:text-yellow-400"
            borderColor="border-yellow-200 dark:border-yellow-900/40"
            isLoading={isLoadingApi}
          />

          {/* 7. Direct Signup Trial Days */}
          <MetricCard
            apiKey="direct_signup_trial_days"
            title="Direct Signup Trial Days"
            value={directTrial ? directTrial.value : config.directSignupTrialDays}
            unit="Days"
            description={
              directTrial?.description ||
              "Trial window in days for direct Play-Store signup (no referral)"
            }
            updatedAt={directTrial?.updated_at}
            roleBadge={{ label: "Trial Period", color: "primary" }}
            iconClass="fa-solid fa-clock-rotate-left"
            iconBg="bg-cyan-50 dark:bg-cyan-500/15"
            iconColor="text-cyan-600 dark:text-cyan-400"
            borderColor="border-cyan-200 dark:border-cyan-900/40"
            isLoading={isLoadingApi}
          />
        </div>
      </div>

      {/* Feature Limits & Rate Summary Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* MR Features Limits Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <i className="fa-solid fa-users text-sm" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  MR Feature Quotas & Coin Costs
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Digital Reminders, Jobs, Samples, and Tour Plans
                </p>
              </div>
            </div>
            <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              Role: MR
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {isLoadingMrFeatures ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 p-3 animate-pulse dark:border-gray-800 dark:bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-gray-200 dark:bg-gray-700" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-28 rounded bg-gray-200 dark:bg-gray-700" />
                        <div className="h-2.5 w-36 rounded bg-gray-200 dark:bg-gray-700" />
                      </div>
                    </div>
                    <div className="h-6 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                ))}
              </div>
            ) : mrFeatureRatios && mrFeatureRatios.length > 0 ? (
              mrFeatureRatios.map((item) => {
                const def = MR_FEATURE_DEFINITIONS[item.feature] || {
                  label: item.feature
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase()),
                  iconClass: "fa-solid fa-layer-group",
                  iconBg:
                    "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
                  iconColor: "text-blue-600 dark:text-blue-400",
                  unit: "units",
                  description: "MR feature quota & coin consumption ratio",
                };

                return (
                  <div
                    key={item.feature}
                    className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-gray-50/50 p-3 transition-colors hover:border-blue-200 dark:border-gray-800 dark:bg-white/[0.02] dark:hover:border-blue-900/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${def.iconBg}`}
                      >
                        <i className={`${def.iconClass} text-sm`} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                            {def.label}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[9px] font-bold ${
                              item.is_active
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${
                                item.is_active ? "bg-emerald-500" : "bg-gray-400"
                              }`}
                            />
                            {item.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Quota:{" "}
                          <span className="font-semibold text-gray-800 dark:text-white/90">
                            +{item.additional_limits}
                          </span>{" "}
                          {def.unit} per allocation
                        </p>
                        {item.updated_at && (
                          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                            <i className="fa-regular fa-clock text-[9px]" />
                            <span>Updated: {item.updated_at}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                        <i className="fa-solid fa-coins text-[10px]" />
                        <span>
                          {item.coins_required}{" "}
                          {item.coins_required === 1 ? "Coin" : "Coins"}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 sm:mt-1">
                        per +{item.additional_limits} slot
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              Object.entries(config.mrFeatures).map(([key, feature]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 p-3 dark:border-gray-800 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-2xs dark:bg-gray-800 dark:text-gray-300">
                      <i className={`${feature.iconClass} text-xs`} />
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold text-gray-800 dark:text-white/90">
                        {feature.label}
                      </h4>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Free:{" "}
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {feature.limit}
                        </span>{" "}
                        {feature.unit}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                      <i className="fa-solid fa-coins text-[10px]" />
                      <span>{feature.coinCost} Coins</span>
                    </div>
                    <p className="text-[10px] text-gray-400">per extra unit</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Doctor Features Limits Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <i className="fa-solid fa-user-doctor text-sm" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  Doctor Feature Quotas & Coin Costs
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Doctor Requirements & Clinic Job Postings
                </p>
              </div>
            </div>
            <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              Role: Doctor
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {isLoadingDoctorFeatures ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 p-3 animate-pulse dark:border-gray-800 dark:bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-gray-200 dark:bg-gray-700" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-28 rounded bg-gray-200 dark:bg-gray-700" />
                        <div className="h-2.5 w-36 rounded bg-gray-200 dark:bg-gray-700" />
                      </div>
                    </div>
                    <div className="h-6 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                ))}
              </div>
            ) : doctorFeatureRatios && doctorFeatureRatios.length > 0 ? (
              doctorFeatureRatios.map((item) => {
                const def = DOCTOR_FEATURE_DEFINITIONS[item.feature] || {
                  label: item.feature
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase()),
                  iconClass: "fa-solid fa-layer-group",
                  iconBg:
                    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
                  iconColor: "text-emerald-600 dark:text-emerald-400",
                  unit: "units",
                  description: "Doctor feature quota & coin consumption ratio",
                };

                return (
                  <div
                    key={item.feature}
                    className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-gray-50/50 p-3 transition-colors hover:border-emerald-200 dark:border-gray-800 dark:bg-white/[0.02] dark:hover:border-emerald-900/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${def.iconBg}`}
                      >
                        <i className={`${def.iconClass} text-sm`} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                            {def.label}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[9px] font-bold ${
                              item.is_active
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${
                                item.is_active ? "bg-emerald-500" : "bg-gray-400"
                              }`}
                            />
                            {item.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Quota:{" "}
                          <span className="font-semibold text-gray-800 dark:text-white/90">
                            +{item.additional_limits}
                          </span>{" "}
                          {def.unit} per allocation
                        </p>
                        {item.updated_at ? (
                          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                            <i className="fa-regular fa-clock text-[9px]" />
                            <span>Updated: {item.updated_at}</span>
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                        <i className="fa-solid fa-coins text-[10px]" />
                        <span>
                          {item.coins_required}{" "}
                          {item.coins_required === 1 ? "Coin" : "Coins"}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 sm:mt-1">
                        per +{item.additional_limits} slot
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              Object.entries(config.doctorFeatures).map(([key, feature]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 p-3 dark:border-gray-800 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-2xs dark:bg-gray-800 dark:text-gray-300">
                      <i className={`${feature.iconClass} text-xs`} />
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold text-gray-800 dark:text-white/90">
                        {feature.label}
                      </h4>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Free:{" "}
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {feature.limit}
                        </span>{" "}
                        {feature.unit}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                      <i className="fa-solid fa-coins text-[10px]" />
                      <span>{feature.coinCost} Coins</span>
                    </div>
                    <p className="text-[10px] text-gray-400">per extra unit</p>
                  </div>
                </div>
              ))
            )}

            {/* Quick overview note */}
            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs text-emerald-800 dark:border-emerald-900/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <div className="flex items-start gap-2">
                <i className="fa-solid fa-circle-info mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Doctors receive {doctorJoining ? doctorJoining.value : config.doctorJoiningCoins} bonus coins upon registration which covers initial requirement posts and job recruitments.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
