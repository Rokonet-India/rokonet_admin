import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";
import {
  CoinConfigApiResponse,
  CoinConfigItem,
  CoinConfiguration,
  CoinPackage,
  CoinTransaction,
  UpdateJoiningCoinsPayload,
  UpdateJoiningCoinsResponse,
  UpdateReferralCoinsPayload,
  UpdateReferralCoinsResponse,
  MrFeatureRatio,
  MrFeaturesConfigApiResponse,
  DoctorFeatureRatio,
  DoctorFeaturesConfigApiResponse,
  UpdateMrFeatureRatioPayload,
  UpdateMrFeatureRatioResponse,
  UpdateDoctorFeatureRatioPayload,
  UpdateDoctorFeatureRatioResponse,
  CoinPackageApiItem,
  CoinPackagesApiResponse,
  CreateCoinPackagePayload,
  CreateCoinPackageResponse,
  UpdateCoinPackagePayload,
  UpdateCoinPackageResponse,
  DeleteCoinPackageResponse,
} from "@/types/coins";

export const FALLBACK_COIN_CONFIG_ITEMS: CoinConfigItem[] = [
  {
    key: "mr_joining_coins",
    value: 10,
    description: "Coins given to new MR at registration",
    updated_at: "16 Sep 2026 06:07 PM",
  },
  {
    key: "doctor_joining_coins",
    value: 10,
    description: "Coins given to new Doctor at registration",
    updated_at: "16 Sep 2026 06:07 PM",
  },
  {
    key: "mr_referral_reward",
    value: 5,
    description: "Coins given to MR referrer on referred user first activity",
    updated_at: "16 Sep 2026 06:08 PM",
  },
  {
    key: "doctor_referral_reward",
    value: 5,
    description: "Coins given to Doctor referrer on referred user first activity",
    updated_at: "16 Sep 2026 06:08 PM",
  },
  {
    key: "referral_activity_days",
    value: 7,
    description: "Days window for referred user first qualifying activity",
    updated_at: "10 Sep 2026 06:37 AM",
  },
  {
    key: "coins_per_limit",
    value: 1,
    description: "1 coin = 1 additional feature limit slot",
    updated_at: "10 Sep 2026 06:37 AM",
  },
  {
    key: "direct_signup_trial_days",
    value: 7,
    description: "Trial window in days for direct Play-Store signup (no referral)",
    updated_at: "10 Sep 2026 06:37 AM",
  },
];

export async function fetchCoinConfigApi(): Promise<CoinConfigApiResponse> {
  try {
    const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfig}`;
    const { response, data } = await authFetchJson<CoinConfigApiResponse>(url, {
      method: "GET",
    });

    if (
      response.ok &&
      data.status === "success" &&
      Array.isArray(data.config)
    ) {
      return data;
    }
  } catch (error) {
    console.warn("fetchCoinConfigApi error, using fallback config:", error);
  }

  return {
    status: "success",
    config: FALLBACK_COIN_CONFIG_ITEMS,
  };
}

export const FALLBACK_MR_FEATURE_RATIOS: MrFeatureRatio[] = [
  {
    role: "mr",
    feature: "digital_reminder",
    coins_required: 2,
    additional_limits: 1,
    is_active: true,
    updated_at: "16 Sep 2026 05:49 PM",
  },
  {
    role: "mr",
    feature: "job",
    coins_required: 1,
    additional_limits: 2,
    is_active: true,
    updated_at: "16 Sep 2026 06:03 PM",
  },
  {
    role: "mr",
    feature: "sample",
    coins_required: 1,
    additional_limits: 1,
    is_active: true,
    updated_at: null,
  },
  {
    role: "mr",
    feature: "tour_plan",
    coins_required: 1,
    additional_limits: 1,
    is_active: true,
    updated_at: null,
  },
];

export async function fetchMrFeaturesConfigApi(): Promise<MrFeaturesConfigApiResponse> {
  try {
    const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigMrFeatures}`;
    const { response, data } = await authFetchJson<MrFeaturesConfigApiResponse>(
      url,
      {
        method: "GET",
      }
    );

    if (
      response.ok &&
      data.status === "success" &&
      Array.isArray(data.ratios)
    ) {
      return data;
    }
  } catch (error) {
    console.warn(
      "fetchMrFeaturesConfigApi error, using fallback config:",
      error
    );
  }

  return {
    status: "success",
    role: "mr",
    ratios: FALLBACK_MR_FEATURE_RATIOS,
  };
}

export const FALLBACK_DOCTOR_FEATURE_RATIOS: DoctorFeatureRatio[] = [
  {
    role: "doctor",
    feature: "doctor_requirement",
    coins_required: 1,
    additional_limits: 1,
    is_active: true,
    updated_at: null,
  },
  {
    role: "doctor",
    feature: "job",
    coins_required: 1,
    additional_limits: 1,
    is_active: true,
    updated_at: null,
  },
];

export async function fetchDoctorFeaturesConfigApi(): Promise<DoctorFeaturesConfigApiResponse> {
  try {
    const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigDoctorFeatures}`;
    const { response, data } =
      await authFetchJson<DoctorFeaturesConfigApiResponse>(url, {
        method: "GET",
      });

    if (
      response.ok &&
      data.status === "success" &&
      Array.isArray(data.ratios)
    ) {
      return data;
    }
  } catch (error) {
    console.warn(
      "fetchDoctorFeaturesConfigApi error, using fallback config:",
      error
    );
  }

  return {
    status: "success",
    role: "doctor",
    ratios: FALLBACK_DOCTOR_FEATURE_RATIOS,
  };
}

export async function updateJoiningCoinsApi(
  payload: UpdateJoiningCoinsPayload
): Promise<UpdateJoiningCoinsResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigJoining}`;
  const body = JSON.stringify(payload);

  // Note: Server router accepts PUT (curl returns 405 Method Not Allowed with allow: PUT on POST).
  // We try PUT first and gracefully fallback between PUT and POST if either returns 405.
  let response: Response;
  let data: UpdateJoiningCoinsResponse;

  try {
    const result = await authFetchJson<UpdateJoiningCoinsResponse>(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = result.response;
    data = result.data;
  } catch (putError) {
    try {
      const postResult = await authFetchJson<UpdateJoiningCoinsResponse>(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });
      response = postResult.response;
      data = postResult.data;
    } catch {
      throw putError;
    }
  }

  // If status was 405 from PUT, retry with POST
  if (response.status === 405) {
    const postResult = await authFetchJson<UpdateJoiningCoinsResponse>(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = postResult.response;
    data = postResult.data;
  }

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to update joining coin configuration (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export async function updateReferralCoinsApi(
  payload: UpdateReferralCoinsPayload
): Promise<UpdateReferralCoinsResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigReferral}`;
  const body = JSON.stringify(payload);

  let response: Response;
  let data: UpdateReferralCoinsResponse;

  try {
    const result = await authFetchJson<UpdateReferralCoinsResponse>(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = result.response;
    data = result.data;
  } catch (putError) {
    try {
      const postResult = await authFetchJson<UpdateReferralCoinsResponse>(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });
      response = postResult.response;
      data = postResult.data;
    } catch {
      throw putError;
    }
  }

  if (response.status === 405) {
    const postResult = await authFetchJson<UpdateReferralCoinsResponse>(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = postResult.response;
    data = postResult.data;
  }

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to update referral reward configuration (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export async function updateMrFeatureRatioApi(
  feature: string,
  payload: UpdateMrFeatureRatioPayload
): Promise<UpdateMrFeatureRatioResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigMrFeatures}/${encodeURIComponent(feature)}`;
  const body = JSON.stringify(payload);

  let response: Response;
  let data: UpdateMrFeatureRatioResponse;

  try {
    const result = await authFetchJson<UpdateMrFeatureRatioResponse>(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = result.response;
    data = result.data;
  } catch (putError) {
    try {
      const postResult = await authFetchJson<UpdateMrFeatureRatioResponse>(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });
      response = postResult.response;
      data = postResult.data;
    } catch {
      throw putError;
    }
  }

  if (response.status === 405) {
    const postResult = await authFetchJson<UpdateMrFeatureRatioResponse>(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = postResult.response;
    data = postResult.data;
  }

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to update MR '${feature}' ratio configuration (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export async function updateDoctorFeatureRatioApi(
  feature: string,
  payload: UpdateDoctorFeatureRatioPayload
): Promise<UpdateDoctorFeatureRatioResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsConfigDoctorFeatures}/${encodeURIComponent(feature)}`;
  const body = JSON.stringify(payload);

  let response: Response;
  let data: UpdateDoctorFeatureRatioResponse;

  try {
    const result = await authFetchJson<UpdateDoctorFeatureRatioResponse>(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = result.response;
    data = result.data;
  } catch (putError) {
    try {
      const postResult = await authFetchJson<UpdateDoctorFeatureRatioResponse>(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });
      response = postResult.response;
      data = postResult.data;
    } catch {
      throw putError;
    }
  }

  if (response.status === 405) {
    const postResult = await authFetchJson<UpdateDoctorFeatureRatioResponse>(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
    response = postResult.response;
    data = postResult.data;
  }

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to update Doctor '${feature}' ratio configuration (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export function mapConfigItemsToMap(
  items: CoinConfigItem[]
): Record<string, CoinConfigItem> {
  const map: Record<string, CoinConfigItem> = {};
  items.forEach((item) => {
    map[item.key] = item;
  });
  return map;
}

export const DEFAULT_COIN_CONFIGURATION: CoinConfiguration = {
  mrJoiningCoins: 10,
  doctorJoiningCoins: 10,
  mrReferralReward: 5,
  doctorReferralReward: 5,
  referralActivityDays: 7,
  coinsPerLimit: 1,
  directSignupTrialDays: 7,
  mrFeatures: {
    digitalReminder: {
      limit: 30,
      coinCost: 2,
      unit: "reminders/month",
      label: "Digital Reminder",
      description: "Monthly free digital reminders limit and coin deduction per additional reminder sent.",
      iconClass: "fa-solid fa-bell",
    },
    jobs: {
      limit: 10,
      coinCost: 5,
      unit: "applications/month",
      label: "Jobs",
      description: "Monthly free MR job applications limit and coin cost per extra application submitted.",
      iconClass: "fa-solid fa-briefcase",
    },
    samples: {
      limit: 20,
      coinCost: 10,
      unit: "requests/month",
      label: "Samples",
      description: "Monthly drug/product sample requests limit and coins consumed per extra sample order.",
      iconClass: "fa-solid fa-box",
    },
    tourPlan: {
      limit: 4,
      coinCost: 15,
      unit: "plans/month",
      label: "Tour Plan",
      description: "Monthly tour plan submissions allowed and coin cost required per additional route/plan.",
      iconClass: "fa-solid fa-route",
    },
  },
  doctorFeatures: {
    doctorRequirement: {
      limit: 15,
      coinCost: 5,
      unit: "posts/month",
      label: "Doctor Requirement",
      description: "Monthly clinic & product requirements posted by doctors and coin charge per additional post.",
      iconClass: "fa-solid fa-clipboard-list",
    },
    jobs: {
      limit: 5,
      coinCost: 20,
      unit: "postings/month",
      label: "Doctor Jobs",
      description: "Monthly hospital/clinic staff job openings created by doctor and coin cost per additional opening.",
      iconClass: "fa-solid fa-user-doctor",
    },
  },
  lastUpdated: new Date().toISOString(),
};

export const FALLBACK_COIN_PACKAGE_API_ITEMS: CoinPackageApiItem[] = [
  {
    id: 1,
    name: "basic",
    coins: 5,
    price: 199.0,
    currency: "INR",
    is_active: true,
    display_order: 0,
    created_at: "16 Sep 2026 05:21 PM",
    updated_at: "22 Sep 2026 03:53 AM",
  },
];

export async function fetchCoinPackagesApi(
  isActive: boolean = true
): Promise<CoinPackagesApiResponse> {
  try {
    const query = isActive !== undefined ? `?is_active=${isActive}` : "";
    const url = `${API_BASE_URL}${apiEndpoints.admin.coinsPackages}${query}`;
    const { response, data } = await authFetchJson<CoinPackagesApiResponse>(
      url,
      {
        method: "GET",
      }
    );

    if (
      response.ok &&
      data.status === "success" &&
      Array.isArray(data.packages)
    ) {
      return data;
    }
  } catch (error) {
    console.warn("fetchCoinPackagesApi error, using fallback packages:", error);
  }

  return {
    status: "success",
    total: FALLBACK_COIN_PACKAGE_API_ITEMS.length,
    packages: FALLBACK_COIN_PACKAGE_API_ITEMS,
  };
}

export async function createCoinPackageApi(
  payload: CreateCoinPackagePayload
): Promise<CreateCoinPackageResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsPackages}`;
  const body = JSON.stringify({
    name: payload.name.trim(),
    coins: Number(payload.coins),
    price: Number(payload.price),
    currency: payload.currency || "INR",
    is_active: Boolean(payload.is_active),
    display_order: Number(payload.display_order) || 0,
  });

  const { response, data } = await authFetchJson<CreateCoinPackageResponse>(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    }
  );

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to create coin package (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export async function updateCoinPackageApi(
  packageId: number | string,
  payload: UpdateCoinPackagePayload
): Promise<UpdateCoinPackageResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsPackages}/${encodeURIComponent(packageId)}`;
  const body = JSON.stringify({
    name: payload.name.trim(),
    coins: Number(payload.coins),
    price: Number(payload.price),
    currency: payload.currency || "INR",
    is_active: Boolean(payload.is_active),
    display_order: Number(payload.display_order) || 0,
  });

  const { response, data } = await authFetchJson<UpdateCoinPackageResponse>(
    url,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    }
  );

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to update coin package (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export async function deleteCoinPackageApi(
  packageId: number | string
): Promise<DeleteCoinPackageResponse> {
  const url = `${API_BASE_URL}${apiEndpoints.admin.coinsPackages}/${encodeURIComponent(packageId)}`;

  const { response, data } = await authFetchJson<DeleteCoinPackageResponse>(
    url,
    {
      method: "DELETE",
    }
  );

  if (!response.ok || data.status !== "success") {
    const errorMsg =
      data.message ||
      data.detail ||
      data.error?.detail ||
      `Failed to delete coin package (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

export function convertApiPackagesToCoinPackages(
  apiPackages: CoinPackageApiItem[]
): CoinPackage[] {
  return apiPackages.map((apiPkg) => ({
    id: String(apiPkg.id),
    name: apiPkg.name.charAt(0).toUpperCase() + apiPkg.name.slice(1),
    description: `${apiPkg.coins} Coins Package (${apiPkg.currency === "INR" ? "₹" : apiPkg.currency} ${apiPkg.price})`,
    coins: apiPkg.coins,
    bonusCoins: 0,
    price: apiPkg.price,
    currency: apiPkg.currency === "INR" ? "₹" : apiPkg.currency,
    targetAudience: "all",
    validityDays: 0,
    badge: apiPkg.name.toUpperCase(),
    isActive: apiPkg.is_active,
    displayOrder: apiPkg.display_order,
    features: [
      `${apiPkg.coins} Coins credited instantly to wallet upon purchase`,
      "Unlocks all MR & Doctor feature quotas",
      "Lifetime validity — zero expiration",
    ],
    createdAt: apiPkg.created_at || new Date().toISOString(),
    updatedAt: apiPkg.updated_at,
  }));
}

export const INITIAL_COIN_PACKAGES: CoinPackage[] = [
  {
    id: "pkg_1",
    name: "Starter Coin Pack",
    description: "Ideal for new users to experience premium features with zero commitment.",
    coins: 100,
    bonusCoins: 10,
    price: 199,
    currency: "₹",
    targetAudience: "all",
    validityDays: 30,
    badge: "Starter",
    isActive: true,
    features: [
      "100 Base Coins + 10 Bonus Coins",
      "Valid for 30 days from purchase",
      "Unlock Digital Reminders & Jobs",
      "Instant wallet credit upon payment",
    ],
    salesCount: 412,
    createdAt: "2026-01-15T10:00:00.000Z",
  },
  {
    id: "pkg_2",
    name: "MR Pro Growth Bundle",
    description: "Designed specifically for Medical Reps to maximize doctor connections and tour plans.",
    coins: 500,
    bonusCoins: 75,
    price: 799,
    currency: "₹",
    targetAudience: "mr",
    validityDays: 90,
    badge: "Popular",
    isActive: true,
    features: [
      "500 Base Coins + 75 Bonus Coins",
      "Valid for 90 days",
      "Priority Sample Request dispatch",
      "Unlock extra Monthly Tour Plans",
      "Unlimited Job Applications boost",
    ],
    salesCount: 840,
    createdAt: "2026-01-20T12:30:00.000Z",
  },
  {
    id: "pkg_3",
    name: "Doctor Practice Booster",
    description: "Tailored for doctors seeking clinic staff, requirement broadcasts, and verified MR reach.",
    coins: 1000,
    bonusCoins: 200,
    price: 1499,
    currency: "₹",
    targetAudience: "doctor",
    validityDays: 180,
    badge: "Best Value",
    isActive: true,
    features: [
      "1,000 Base Coins + 200 Bonus Coins",
      "Valid for 180 days (6 Months)",
      "Post up to 10 Hospital/Clinic Jobs",
      "Unlimited Requirement broadcasts",
      "Priority verified doctor badge in search",
    ],
    salesCount: 620,
    createdAt: "2026-02-01T09:15:00.000Z",
  },
  {
    id: "pkg_4",
    name: "Enterprise Super Pack",
    description: "Complete power package with maximum coin savings and lifetime rollover.",
    coins: 2500,
    bonusCoins: 600,
    price: 2999,
    currency: "₹",
    targetAudience: "all",
    validityDays: 0,
    badge: "Enterprise",
    isActive: true,
    features: [
      "2,500 Base Coins + 600 Bonus Coins (Total: 3,100)",
      "Lifetime validity — coins never expire",
      "All MR & Doctor features unlocked",
      "Dedicated account & support manager",
      "Direct phone & WhatsApp hotline",
    ],
    salesCount: 315,
    createdAt: "2026-02-10T14:45:00.000Z",
  },
];

export const INITIAL_COIN_TRANSACTIONS: CoinTransaction[] = [
  {
    id: "tx_101",
    userType: "Doctor",
    userName: "Dr. Ananya Sharma",
    userEmail: "ananya.sharma@hospital.com",
    activityType: "Joining Bonus",
    featureName: "Doctor Direct Registration",
    coinsChange: 100,
    date: "2026-09-22 08:45 AM",
    status: "Completed",
  },
  {
    id: "tx_102",
    userType: "MR",
    userName: "Vikram Singh",
    userEmail: "vikram.singh@medipharm.com",
    activityType: "Referral Reward",
    featureName: "Referred Dr. Rahul Mehta",
    coinsChange: 25,
    date: "2026-09-22 07:15 AM",
    status: "Completed",
  },
  {
    id: "tx_103",
    userType: "MR",
    userName: "Sneha Patel",
    userEmail: "sneha.patel@healthcore.com",
    activityType: "Package Purchase",
    featureName: "MR Pro Growth Bundle (575 Coins)",
    coinsChange: 575,
    date: "2026-09-21 05:20 PM",
    status: "Completed",
  },
  {
    id: "tx_104",
    userType: "MR",
    userName: "Arjun Desai",
    userEmail: "arjun.desai@biolife.com",
    activityType: "Feature Limit Deduction",
    featureName: "Digital Reminder extra pack (Limit reached)",
    coinsChange: -10,
    date: "2026-09-21 02:10 PM",
    status: "Completed",
  },
  {
    id: "tx_105",
    userType: "Doctor",
    userName: "Dr. Priya Nair",
    userEmail: "priya.nair@hospital.com",
    activityType: "Feature Limit Deduction",
    featureName: "Job Posting beyond monthly limit",
    coinsChange: -20,
    date: "2026-09-20 11:30 AM",
    status: "Completed",
  },
  {
    id: "tx_106",
    userType: "Doctor",
    userName: "Dr. Rajesh Gupta",
    userEmail: "rajesh.gupta@maxcare.org",
    activityType: "Package Purchase",
    featureName: "Doctor Practice Booster (1200 Coins)",
    coinsChange: 1200,
    date: "2026-09-19 04:00 PM",
    status: "Completed",
  },
];

const CONFIG_STORAGE_KEY = "rokonet_coin_configuration";
const PACKAGES_STORAGE_KEY = "rokonet_coin_packages";

export function getStoredCoinConfiguration(): CoinConfiguration {
  if (typeof window === "undefined") {
    return DEFAULT_COIN_CONFIGURATION;
  }
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_COIN_CONFIGURATION;
    }
    const parsed = JSON.parse(raw);
    // Deep merge with defaults to avoid broken state if schema changes
    return {
      ...DEFAULT_COIN_CONFIGURATION,
      ...parsed,
      mrFeatures: {
        ...DEFAULT_COIN_CONFIGURATION.mrFeatures,
        ...(parsed.mrFeatures || {}),
      },
      doctorFeatures: {
        ...DEFAULT_COIN_CONFIGURATION.doctorFeatures,
        ...(parsed.doctorFeatures || {}),
      },
    };
  } catch (error) {
    console.error("Failed to parse coin configuration from storage:", error);
    return DEFAULT_COIN_CONFIGURATION;
  }
}

export function saveStoredCoinConfiguration(
  config: CoinConfiguration
): CoinConfiguration {
  const updatedConfig: CoinConfiguration = {
    ...config,
    lastUpdated: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(
        CONFIG_STORAGE_KEY,
        JSON.stringify(updatedConfig)
      );
    } catch (error) {
      console.error("Failed to save coin configuration to storage:", error);
    }
  }
  return updatedConfig;
}

export function resetStoredCoinConfiguration(): CoinConfiguration {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to reset coin configuration in storage:", error);
    }
  }
  return DEFAULT_COIN_CONFIGURATION;
}

export function getStoredCoinPackages(): CoinPackage[] {
  if (typeof window === "undefined") {
    return INITIAL_COIN_PACKAGES;
  }
  try {
    const raw = localStorage.getItem(PACKAGES_STORAGE_KEY);
    if (!raw) {
      return INITIAL_COIN_PACKAGES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_COIN_PACKAGES;
  } catch (error) {
    console.error("Failed to parse coin packages from storage:", error);
    return INITIAL_COIN_PACKAGES;
  }
}

export function saveStoredCoinPackages(packages: CoinPackage[]): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(packages));
    } catch (error) {
      console.error("Failed to save coin packages to storage:", error);
    }
  }
}

export function resetStoredCoinPackages(): CoinPackage[] {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(PACKAGES_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to reset coin packages in storage:", error);
    }
  }
  return INITIAL_COIN_PACKAGES;
}
