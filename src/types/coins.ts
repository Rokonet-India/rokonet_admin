export type TargetAudience = "all" | "mr" | "doctor";

export interface CoinConfigItem {
  key: string;
  value: number;
  description: string;
  updated_at: string;
}

export interface CoinConfigApiResponse {
  status: string;
  config: CoinConfigItem[];
  message?: string;
}

export interface UpdateJoiningCoinsPayload {
  mr_joining_coins: number;
  doctor_joining_coins: number;
}

export interface UpdateJoiningCoinsResponse {
  status: string;
  message?: string;
  config?: CoinConfigItem[];
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface UpdateReferralCoinsPayload {
  mr_referral_reward: number;
  doctor_referral_reward: number;
}

export interface UpdateReferralCoinsResponse {
  status: string;
  message?: string;
  config?: CoinConfigItem[];
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface MrFeatureRatio {
  role: "mr" | string;
  feature: "digital_reminder" | "job" | "sample" | "tour_plan" | string;
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
  updated_at: string | null;
}

export interface MrFeaturesConfigApiResponse {
  status: string;
  role?: string;
  ratios: MrFeatureRatio[];
  message?: string;
}

export interface UpdateMrFeatureRatioPayload {
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
}

export interface UpdateMrFeatureRatioResponse {
  status: string;
  message?: string;
  ratio?: MrFeatureRatio;
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface DoctorFeatureRatio {
  role: "doctor" | string;
  feature: "doctor_requirement" | "job" | string;
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
  updated_at: string | null;
}

export interface DoctorFeaturesConfigApiResponse {
  status: string;
  role?: string;
  ratios: DoctorFeatureRatio[];
  message?: string;
}

export interface UpdateDoctorFeatureRatioPayload {
  coins_required: number;
  additional_limits: number;
  is_active: boolean;
}

export interface UpdateDoctorFeatureRatioResponse {
  status: string;
  message?: string;
  ratio?: DoctorFeatureRatio;
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface CoinOverview {
  mrJoiningCoins: number;
  doctorJoiningCoins: number;
  mrReferralReward: number;
  doctorReferralReward: number;
  referralActivityDays: number;
  coinsPerLimit: number;
  directSignupTrialDays: number;
}

export interface FeatureRule {
  limit: number;
  coinCost: number;
  unit: string;
  label: string;
  description: string;
  iconClass: string;
}

export interface MRFeatureLimits {
  digitalReminder: FeatureRule;
  jobs: FeatureRule;
  samples: FeatureRule;
  tourPlan: FeatureRule;
}

export interface DoctorFeatureLimits {
  doctorRequirement: FeatureRule;
  jobs: FeatureRule;
}

export interface CoinConfiguration {
  mrJoiningCoins: number;
  doctorJoiningCoins: number;
  mrReferralReward: number;
  doctorReferralReward: number;
  referralActivityDays: number;
  coinsPerLimit: number;
  directSignupTrialDays: number;
  mrFeatures: MRFeatureLimits;
  doctorFeatures: DoctorFeatureLimits;
  lastUpdated?: string;
}

export interface CoinPackageApiItem {
  id: number | string;
  name: string;
  coins: number;
  price: number;
  currency: string;
  is_active: boolean;
  display_order?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CoinPackagesApiResponse {
  status: string;
  total?: number;
  packages: CoinPackageApiItem[];
  message?: string;
}

export interface CreateCoinPackagePayload {
  name: string;
  coins: number;
  price: number;
  currency: string;
  is_active: boolean;
  display_order: number;
}

export interface CreateCoinPackageResponse {
  status: string;
  message: string;
  package: CoinPackageApiItem;
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface UpdateCoinPackagePayload {
  name: string;
  coins: number;
  price: number;
  currency: string;
  is_active: boolean;
  display_order: number;
}

export interface UpdateCoinPackageResponse {
  status: string;
  message: string;
  package: CoinPackageApiItem;
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface DeleteCoinPackageResponse {
  status: string;
  message: string;
  detail?: string;
  error?: {
    code?: string;
    detail?: string;
  };
}

export interface CoinPackage {
  id: string;
  name: string;
  description?: string;
  coins: number;
  bonusCoins: number;
  price: number;
  currency: string;
  targetAudience: TargetAudience;
  validityDays: number; // 0 = Lifetime
  badge?: string;
  isActive: boolean;
  features: string[];
  displayOrder?: number;
  salesCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CoinTransaction {
  id: string;
  userType: "MR" | "Doctor";
  userName: string;
  userEmail?: string;
  activityType:
    | "Joining Bonus"
    | "Referral Reward"
    | "Package Purchase"
    | "Feature Limit Deduction"
    | "Admin Adjustment";
  featureName?: string;
  coinsChange: number; // positive = credit, negative = debit
  date: string;
  status: "Completed" | "Pending" | "Failed";
}
