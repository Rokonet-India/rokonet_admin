"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import CoinOverviewTab from "./CoinOverviewTab";
import CoinConfigurationTab from "./CoinConfigurationTab";
import CoinPackagesTab from "./CoinPackagesTab";
import useGoBack from "@/hooks/useGoBack";
import {
  CoinConfigItem,
  CoinConfiguration,
  CoinPackage,
  CoinPackageApiItem,
  DoctorFeatureRatio,
  MrFeatureRatio,
} from "@/types/coins";
import {
  FALLBACK_COIN_CONFIG_ITEMS,
  FALLBACK_DOCTOR_FEATURE_RATIOS,
  FALLBACK_MR_FEATURE_RATIOS,
  fetchCoinConfigApi,
  fetchCoinPackagesApi,
  fetchDoctorFeaturesConfigApi,
  fetchMrFeaturesConfigApi,
  convertApiPackagesToCoinPackages,
  getStoredCoinConfiguration,
  getStoredCoinPackages,
  mapConfigItemsToMap,
  resetStoredCoinConfiguration,
  saveStoredCoinConfiguration,
  saveStoredCoinPackages,
} from "@/services/coinService";

type TabKey = "overview" | "configuration" | "packages";

export default function CoinManagement() {
  const goBack = useGoBack();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [config, setConfig] = useState<CoinConfiguration>(() =>
    getStoredCoinConfiguration()
  );
  const [packages, setPackages] = useState<CoinPackage[]>(() =>
    getStoredCoinPackages()
  );

  // API Config state
  const [configItems, setConfigItems] = useState<CoinConfigItem[]>(
    FALLBACK_COIN_CONFIG_ITEMS
  );
  const [mrFeatureRatios, setMrFeatureRatios] = useState<MrFeatureRatio[]>(
    FALLBACK_MR_FEATURE_RATIOS
  );
  const [doctorFeatureRatios, setDoctorFeatureRatios] = useState<
    DoctorFeatureRatio[]
  >(FALLBACK_DOCTOR_FEATURE_RATIOS);
  const [apiPackages, setApiPackages] = useState<CoinPackageApiItem[]>([]);
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(true);
  const [isLoadingMrFeatures, setIsLoadingMrFeatures] = useState<boolean>(true);
  const [isLoadingDoctorFeatures, setIsLoadingDoctorFeatures] =
    useState<boolean>(true);
  const [isLoadingPackages, setIsLoadingPackages] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSyncTime, setApiSyncTime] = useState<string>("");

  const handleRefreshPackages = useCallback(async () => {
    setIsLoadingPackages(true);
    try {
      const res = await fetchCoinPackagesApi(true);
      if (res && Array.isArray(res.packages) && res.packages.length > 0) {
        setApiPackages(res.packages);
        const converted = convertApiPackagesToCoinPackages(res.packages);
        setPackages(converted);
        saveStoredCoinPackages(converted);
      }
    } catch (err) {
      console.warn("Failed to refresh packages:", err);
    } finally {
      setIsLoadingPackages(false);
    }
  }, []);

  const handleRefreshApi = useCallback(async () => {
    setIsLoadingApi(true);
    setIsLoadingMrFeatures(true);
    setIsLoadingDoctorFeatures(true);
    setIsLoadingPackages(true);
    setApiError(null);
    try {
      const [res, mrFeaturesRes, doctorFeaturesRes, packagesRes] =
        await Promise.all([
          fetchCoinConfigApi(),
          fetchMrFeaturesConfigApi(),
          fetchDoctorFeaturesConfigApi(),
          fetchCoinPackagesApi(true),
        ]);

      if (res && Array.isArray(res.config) && res.config.length > 0) {
        setConfigItems(res.config);
        setApiSyncTime(new Date().toLocaleTimeString());

        // Update config state with API values
        const map = mapConfigItemsToMap(res.config);
        setConfig((prev) => ({
          ...prev,
          mrJoiningCoins: map["mr_joining_coins"]?.value ?? prev.mrJoiningCoins,
          doctorJoiningCoins:
            map["doctor_joining_coins"]?.value ?? prev.doctorJoiningCoins,
          mrReferralReward:
            map["mr_referral_reward"]?.value ?? prev.mrReferralReward,
          doctorReferralReward:
            map["doctor_referral_reward"]?.value ?? prev.doctorReferralReward,
          referralActivityDays:
            map["referral_activity_days"]?.value ?? prev.referralActivityDays,
          coinsPerLimit:
            map["coins_per_limit"]?.value ?? prev.coinsPerLimit,
          directSignupTrialDays:
            map["direct_signup_trial_days"]?.value ?? prev.directSignupTrialDays,
        }));
      }

      if (
        mrFeaturesRes &&
        Array.isArray(mrFeaturesRes.ratios) &&
        mrFeaturesRes.ratios.length > 0
      ) {
        setMrFeatureRatios(mrFeaturesRes.ratios);
      }

      if (
        doctorFeaturesRes &&
        Array.isArray(doctorFeaturesRes.ratios) &&
        doctorFeaturesRes.ratios.length > 0
      ) {
        setDoctorFeatureRatios(doctorFeaturesRes.ratios);
      }

      if (
        packagesRes &&
        Array.isArray(packagesRes.packages) &&
        packagesRes.packages.length > 0
      ) {
        setApiPackages(packagesRes.packages);
        const converted = convertApiPackagesToCoinPackages(packagesRes.packages);
        setPackages(converted);
        saveStoredCoinPackages(converted);
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to load coin configuration"
      );
    } finally {
      setIsLoadingApi(false);
      setIsLoadingMrFeatures(false);
      setIsLoadingDoctorFeatures(false);
      setIsLoadingPackages(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingApi(true);
    setIsLoadingMrFeatures(true);
    setIsLoadingDoctorFeatures(true);
    setIsLoadingPackages(true);

    Promise.all([
      fetchCoinConfigApi(),
      fetchMrFeaturesConfigApi(),
      fetchDoctorFeaturesConfigApi(),
      fetchCoinPackagesApi(true),
    ])
      .then(([res, mrFeaturesRes, doctorFeaturesRes, packagesRes]) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.config) && res.config.length > 0) {
          setConfigItems(res.config);
          setApiSyncTime(new Date().toLocaleTimeString());

          const map = mapConfigItemsToMap(res.config);
          setConfig((prev) => ({
            ...prev,
            mrJoiningCoins: map["mr_joining_coins"]?.value ?? prev.mrJoiningCoins,
            doctorJoiningCoins:
              map["doctor_joining_coins"]?.value ?? prev.doctorJoiningCoins,
            mrReferralReward:
              map["mr_referral_reward"]?.value ?? prev.mrReferralReward,
            doctorReferralReward:
              map["doctor_referral_reward"]?.value ?? prev.doctorReferralReward,
            referralActivityDays:
              map["referral_activity_days"]?.value ?? prev.referralActivityDays,
            coinsPerLimit:
              map["coins_per_limit"]?.value ?? prev.coinsPerLimit,
            directSignupTrialDays:
              map["direct_signup_trial_days"]?.value ?? prev.directSignupTrialDays,
          }));
        }

        if (
          mrFeaturesRes &&
          Array.isArray(mrFeaturesRes.ratios) &&
          mrFeaturesRes.ratios.length > 0
        ) {
          setMrFeatureRatios(mrFeaturesRes.ratios);
        }

        if (
          doctorFeaturesRes &&
          Array.isArray(doctorFeaturesRes.ratios) &&
          doctorFeaturesRes.ratios.length > 0
        ) {
          setDoctorFeatureRatios(doctorFeaturesRes.ratios);
        }

        if (
          packagesRes &&
          Array.isArray(packagesRes.packages) &&
          packagesRes.packages.length > 0
        ) {
          setApiPackages(packagesRes.packages);
          const converted = convertApiPackagesToCoinPackages(
            packagesRes.packages
          );
          setPackages(converted);
          saveStoredCoinPackages(converted);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setApiError(
          err instanceof Error ? err.message : "Failed to load coin config API"
        );
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoadingApi(false);
        setIsLoadingMrFeatures(false);
        setIsLoadingDoctorFeatures(false);
        setIsLoadingPackages(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Save configuration changes
  const handleSaveConfig = (updatedConfig: CoinConfiguration) => {
    const saved = saveStoredCoinConfiguration(updatedConfig);
    setConfig(saved);
  };

  // Handle updated items from Joining Coins API
  const handleJoiningConfigUpdated = (updatedItems: CoinConfigItem[]) => {
    setConfigItems((prev) => {
      const map = new Map(prev.map((item) => [item.key, item]));
      updatedItems.forEach((item) => map.set(item.key, item));
      return Array.from(map.values());
    });

    const map = mapConfigItemsToMap(updatedItems);
    setConfig((prev) => {
      const updated = {
        ...prev,
        mrJoiningCoins: map["mr_joining_coins"]?.value ?? prev.mrJoiningCoins,
        doctorJoiningCoins:
          map["doctor_joining_coins"]?.value ?? prev.doctorJoiningCoins,
      };
      saveStoredCoinConfiguration(updated);
      return updated;
    });
  };

  // Handle updated items from Referral Coins API
  const handleReferralConfigUpdated = (updatedItems: CoinConfigItem[]) => {
    setConfigItems((prev) => {
      const map = new Map(prev.map((item) => [item.key, item]));
      updatedItems.forEach((item) => map.set(item.key, item));
      return Array.from(map.values());
    });

    const map = mapConfigItemsToMap(updatedItems);
    setConfig((prev) => {
      const updated = {
        ...prev,
        mrReferralReward:
          map["mr_referral_reward"]?.value ?? prev.mrReferralReward,
        doctorReferralReward:
          map["doctor_referral_reward"]?.value ?? prev.doctorReferralReward,
      };
      saveStoredCoinConfiguration(updated);
      return updated;
    });
  };

  // Handle updated MR feature ratio from Coin Configuration Tab
  const handleMrFeatureRatioUpdated = (updatedRatio: MrFeatureRatio) => {
    setMrFeatureRatios((prev) => {
      const index = prev.findIndex((r) => r.feature === updatedRatio.feature);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = updatedRatio;
        return copy;
      }
      return [...prev, updatedRatio];
    });

    const featureKeyMap: Record<string, keyof CoinConfiguration["mrFeatures"]> = {
      digital_reminder: "digitalReminder",
      job: "jobs",
      sample: "samples",
      tour_plan: "tourPlan",
    };
    const configKey = featureKeyMap[updatedRatio.feature];
    if (configKey) {
      setConfig((prev) => {
        const updated = {
          ...prev,
          mrFeatures: {
            ...prev.mrFeatures,
            [configKey]: {
              ...prev.mrFeatures[configKey],
              coinCost: updatedRatio.coins_required,
            },
          },
        };
        saveStoredCoinConfiguration(updated);
        return updated;
      });
    }
  };

  // Handle updated Doctor feature ratio from Coin Configuration Tab
  const handleDoctorFeatureRatioUpdated = (
    updatedRatio: DoctorFeatureRatio
  ) => {
    setDoctorFeatureRatios((prev) => {
      const index = prev.findIndex((r) => r.feature === updatedRatio.feature);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = updatedRatio;
        return copy;
      }
      return [...prev, updatedRatio];
    });

    const featureKeyMap: Record<
      string,
      keyof CoinConfiguration["doctorFeatures"]
    > = {
      doctor_requirement: "doctorRequirement",
      job: "jobs",
    };
    const configKey = featureKeyMap[updatedRatio.feature];
    if (configKey) {
      setConfig((prev) => {
        const updated = {
          ...prev,
          doctorFeatures: {
            ...prev.doctorFeatures,
            [configKey]: {
              ...prev.doctorFeatures[configKey],
              coinCost: updatedRatio.coins_required,
            },
          },
        };
        saveStoredCoinConfiguration(updated);
        return updated;
      });
    }
  };

  // Reset configuration to factory defaults
  const handleResetConfig = () => {
    const reset = resetStoredCoinConfiguration();
    setConfig(reset);
  };

  // Package handlers
  const handlePackageCreated = (
    createdApiPkg: CoinPackageApiItem,
    fullPkg?: CoinPackage
  ) => {
    setApiPackages((prev) => [
      createdApiPkg,
      ...prev.filter((p) => String(p.id) !== String(createdApiPkg.id)),
    ]);
    const converted: CoinPackage =
      fullPkg || convertApiPackagesToCoinPackages([createdApiPkg])[0];
    setPackages((prev) => [
      converted,
      ...prev.filter((p) => p.id !== converted.id),
    ]);
    saveStoredCoinPackages([
      converted,
      ...packages.filter((p) => p.id !== converted.id),
    ]);
  };

  const handlePackageUpdated = (
    updatedApiPkg: CoinPackageApiItem,
    fullPkg?: CoinPackage
  ) => {
    setApiPackages((prev) =>
      prev.map((p) =>
        String(p.id) === String(updatedApiPkg.id) ? updatedApiPkg : p
      )
    );
    const converted: CoinPackage =
      fullPkg || convertApiPackagesToCoinPackages([updatedApiPkg])[0];
    setPackages((prev) =>
      prev.map((p) => (p.id === converted.id ? converted : p))
    );
    saveStoredCoinPackages(
      packages.map((p) => (p.id === converted.id ? converted : p))
    );
  };

  const handleAddPackage = (newPkgData: Omit<CoinPackage, "id" | "createdAt">) => {
    const newPackage: CoinPackage = {
      ...newPkgData,
      id: `pkg_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newPackage, ...packages];
    setPackages(updated);
    saveStoredCoinPackages(updated);
  };

  const handleUpdatePackage = (id: string, updates: Partial<CoinPackage>) => {
    const updated = packages.map((p) =>
      p.id === id
        ? { ...p, ...updates, updatedAt: new Date().toISOString() }
        : p
    );
    setPackages(updated);
    saveStoredCoinPackages(updated);
  };

  const handlePackageDeleted = (id: string) => {
    setApiPackages((prev) => prev.filter((p) => String(p.id) !== String(id)));
    const updated = packages.filter((p) => p.id !== id);
    setPackages(updated);
    saveStoredCoinPackages(updated);
  };

  const handleDeletePackage = (id: string) => {
    handlePackageDeleted(id);
  };

  const tabs: { key: TabKey; label: string; iconClass: string; badge?: React.ReactNode }[] = [
    {
      key: "overview",
      label: "Overview",
      iconClass: "fa-solid fa-chart-pie",
    },
    {
      key: "configuration",
      label: "Coin Configuration",
      iconClass: "fa-solid fa-sliders",
    },
    {
      key: "packages",
      label: "Coins Packages",
      iconClass: "fa-solid fa-box-open",
      badge: (
        <span className="ml-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          {packages.length}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <nav className="text-sm text-gray-500 dark:text-gray-400">
        <ol className="flex items-center gap-2">
          <li>
            <Link
              href="/"
              className="transition hover:text-brand-500 dark:hover:text-brand-400"
            >
              Home
            </Link>
          </li>
          <li>
            <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
          </li>
          <li className="font-medium text-gray-800 dark:text-white/90">
            Coin Management
          </li>
        </ol>
      </nav>

      {/* Page Title Header with Left Back Button & Centered Heading */}
      <div className="relative flex items-center justify-between py-1">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <i className="fa-solid fa-arrow-left text-xs" />
          <span>Back</span>
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 text-center">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
            Coin Management
          </h1>
        </div>

        <div className="w-[82px]" aria-hidden="true" />
      </div>

      {/* Tab Navigation Navigation Bar */}
      <div className="border-b border-gray-200 dark:border-gray-800">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto no-scrollbar" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`group inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold sm:px-4 sm:text-sm transition-all duration-150 ${
                  isActive
                    ? "border-brand-500 text-brand-600 dark:border-brand-400 dark:text-brand-400"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <i
                  className={`${tab.iconClass} text-xs sm:text-sm transition-colors ${
                    isActive
                      ? "text-brand-500 dark:text-brand-400"
                      : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300"
                  }`}
                />
                <span>{tab.label}</span>
                {tab.badge}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content Display */}
      <div>
        {activeTab === "overview" && (
          <CoinOverviewTab
            config={config}
            configItems={configItems}
            mrFeatureRatios={mrFeatureRatios}
            doctorFeatureRatios={doctorFeatureRatios}
            isLoadingApi={isLoadingApi}
            isLoadingMrFeatures={isLoadingMrFeatures}
            isLoadingDoctorFeatures={isLoadingDoctorFeatures}
            apiError={apiError}
            apiSyncTime={apiSyncTime}
            onRefreshApi={handleRefreshApi}
          />
        )}

        {activeTab === "configuration" && (
          <CoinConfigurationTab
            initialConfig={config}
            mrFeatureRatios={mrFeatureRatios}
            doctorFeatureRatios={doctorFeatureRatios}
            onSave={handleSaveConfig}
            onReset={handleResetConfig}
            onJoiningConfigUpdated={handleJoiningConfigUpdated}
            onReferralConfigUpdated={handleReferralConfigUpdated}
            onMrFeatureRatioUpdated={handleMrFeatureRatioUpdated}
            onDoctorFeatureRatioUpdated={handleDoctorFeatureRatioUpdated}
          />
        )}

        {activeTab === "packages" && (
          <CoinPackagesTab
            packages={packages}
            apiPackages={apiPackages}
            isLoading={isLoadingPackages}
            onRefresh={handleRefreshPackages}
            onAddPackage={handleAddPackage}
            onPackageCreated={handlePackageCreated}
            onPackageUpdated={handlePackageUpdated}
            onPackageDeleted={handlePackageDeleted}
            onUpdatePackage={handleUpdatePackage}
            onDeletePackage={handleDeletePackage}
          />
        )}
      </div>
    </div>
  );
}
