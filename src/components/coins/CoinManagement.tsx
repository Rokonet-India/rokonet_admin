"use client";

import PageShell from "@/components/common/PageShell";
import React, { useCallback, useEffect, useState } from "react";
import CoinOverviewTab from "./CoinOverviewTab";
import CoinConfigurationTab from "./CoinConfigurationTab";
import CoinPackagesTab from "./CoinPackagesTab";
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
    <PageShell
      title="Coin Management"
      backHref="/"
      actions={
        <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-full border border-slate-200 p-0.5" role="tablist" aria-label="Coin sections">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`btn ${isActive ? "bg-violet-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"}`}
              >
                <i className={`${tab.iconClass} text-xs`} />
                {tab.label}
                {tab.badge}
              </button>
            );
          })}
        </div>
      }
    >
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
    </PageShell>
  );
}
