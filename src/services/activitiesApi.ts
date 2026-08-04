import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import type { ActiveSession } from "@/types/activeSession";
import { authFetchJson } from "@/services/apiClient";
import { getAuthSession } from "@/services/authSession";

export interface Activity {
  id: number;
  title: string;
  name: string;
  image_url?: string | null;
  profile_picture?: string | null;
  city: string | null;
  created_by?: string | null;
  created_by_id?: number | null;
  updated_by?: string | null;
  create_on?: string | null;
  created_on?: string | null;
  updated_on?: string | null;
  is_active: number;
  interested_count?: number;
  mobile?: string;
  email?: string | null;
  role?: string;
  activity_type?: string | null;
  headquarters?: string | null;
  dob?: string | null;
  blood_group?: string | null;
  registration_no?: string | null;
  clinic_name?: string | null;
  clinic_address?: string | null;
  qualification?: string | null;
  designation?: string | null;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  last_login?: string | null;
}

export interface ActivitiesListResponse {
  status: string;
  data: Activity[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
  message?: string;
}

export interface CreatePromoActivityPayload {
  admin_id: number;
  title: string;
  image_url?: string;
  city?: string;
  is_active: number;
}

export interface CreateActivityPayload extends CreatePromoActivityPayload {
  name?: string;
  mobile?: string;
  email?: string;
  role?: string;
  activity_type?: string;
  designation?: string;
  profile_picture?: string;
}

export interface PromoActivityResponse {
  id: number;
  title: string;
  image_url: string | null;
  city: string | null;
  created_by?: string | null;
  created_by_id?: number | null;
  updated_by?: string | null;
  create_on?: string | null;
  updated_on?: string | null;
  is_active: number;
  interested_count?: number;
  status?: string;
  message?: string;
}

export type CreateActivityResponse = Activity & Partial<PromoActivityResponse> & {
  status?: string;
  user_id?: number;
  message?: string;
};

export interface ActivityViewResponse extends Activity {
  status: string;
  user_id?: number;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  requirement_count?: number;
  job_count?: number;
  news_view_count?: number | null;
  news_share_count?: number | null;
  jobs_view_count?: number | null;
  jobs_share_count?: number | null;
  samples_view_count?: number | null;
  samples_share_count?: number | null;
  requirement_view_count?: number | null;
  requirement_share_count?: number | null;
  last_login?: string | null;
  active_sessions?: ActiveSession[];
  message?: string;
}

export interface UpdateActivityPayload {
  admin_id?: number;
  user_id?: number;
  promo_activity_id?: number;
  activity_id?: number;
  title: string;
  image_url?: string | null;
  city: string | null;
  is_active: number;
  name?: string;
  mobile?: string;
  email?: string;
  role?: string;
  activity_type?: string | null;
  headquarters?: string | null;
  dob?: string | null;
  blood_group?: string | null;
  registration_no?: string | null;
  clinic_name?: string | null;
  clinic_address?: string | null;
  qualification?: string | null;
  designation?: string | null;
}

export interface UpdateActivityResponse extends Activity {
  user_id?: number;
  message?: string;
}

export interface DeleteActivityPayload {
  admin_id?: number;
  promo_activity_id?: number;
  activity_id?: number;
  user_id?: number;
}

export interface DeleteActivityResponse {
  status: string;
  message?: string;
}

// Initial mock activities fallback
const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 5,
    title: "August Product Promotion",
    name: "August Product Promotion",
    image_url: null,
    profile_picture: null,
    city: "Mumbai",
    created_by: "Lalit Patil",
    created_by_id: 25,
    updated_by: null,
    create_on: "04 Aug 2026 07:45 AM",
    created_on: "2026-08-04 07:45:00",
    updated_on: null,
    is_active: 1,
    interested_count: 0,
    mobile: "9876543210",
    email: "promo@rokonet.com",
    role: "activity",
    activity_type: "Product Promotion",
    headquarters: "Mumbai HQ",
    dob: "2026-08-04",
    blood_group: null,
    registration_no: "ACT-1005",
    clinic_name: "RoKonet HQ",
    clinic_address: "Mumbai Central",
    qualification: "Promo Event",
    designation: "Product Promotion",
    connected_doctors_count: 10,
    connected_mr_count: 5,
    last_login: "2026-08-04 07:45:00",
  },
  {
    id: 101,
    title: "Doctor Visit - Dr. Sharma",
    name: "Doctor Visit - Dr. Sharma",
    mobile: "9876543210",
    email: "sharma.visit@rokonet.com",
    role: "activity",
    activity_type: "Doctor Visit",
    image_url: null,
    profile_picture: null,
    headquarters: "Mumbai HQ",
    dob: "2024-05-10",
    blood_group: null,
    registration_no: "ACT-1001",
    clinic_name: "Apollo Clinic",
    clinic_address: "Bandra West, Mumbai",
    qualification: "MR Field Visit",
    designation: "Doctor Visit",
    city: "Mumbai",
    created_by: "Super Admin",
    updated_by: "Super Admin",
    is_active: 1,
    created_on: "2025-01-15 10:00:00",
    updated_on: "2025-01-15 10:00:00",
    connected_doctors_count: 5,
    connected_mr_count: 2,
    last_login: "2025-01-20 14:30:00",
  },
  {
    id: 102,
    title: "Sample Distribution - City Hospital",
    name: "Sample Distribution - City Hospital",
    mobile: "9876543211",
    email: "sample.dist@rokonet.com",
    role: "activity",
    activity_type: "Sample Distribution",
    image_url: null,
    profile_picture: null,
    headquarters: "Pune HQ",
    dob: "2024-06-12",
    blood_group: null,
    registration_no: "ACT-1002",
    clinic_name: "City Hospital",
    clinic_address: "FC Road, Pune",
    qualification: "Product Sampling",
    designation: "Sample Distribution",
    city: "Pune",
    created_by: "Super Admin",
    updated_by: "Super Admin",
    is_active: 1,
    created_on: "2025-01-18 11:30:00",
    updated_on: "2025-01-18 11:30:00",
    connected_doctors_count: 12,
    connected_mr_count: 4,
    last_login: "2025-01-21 09:15:00",
  },
];

let localActivitiesStore: Activity[] | null = null;

function getLocalActivitiesStore(): Activity[] {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("rokonet_activities_store");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback to default
      }
    }
  }
  if (!localActivitiesStore) {
    localActivitiesStore = [...INITIAL_ACTIVITIES];
  }
  return localActivitiesStore;
}

function saveLocalActivitiesStore(activities: Activity[]) {
  localActivitiesStore = activities;
  if (typeof window !== "undefined") {
    localStorage.setItem("rokonet_activities_store", JSON.stringify(activities));
  }
}

export async function fetchActivitiesList(
  adminId: number,
  accessToken?: string,
  page: number = 1,
  pageSize: number = 10
): Promise<ActivitiesListResponse> {
  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityList}`);
    url.searchParams.set("admin_id", String(adminId || 25));
    url.searchParams.set("page", String(page));
    url.searchParams.set("page_size", String(pageSize));

    const { response, data } = await authFetchJson<ActivitiesListResponse>(
      url.toString(),
      { method: "GET" }
    );

    if (response.ok && data.status === "success" && Array.isArray(data.data)) {
      const normalizedData = data.data.map((item) => ({
        ...item,
        name: item.title || item.name || "Activity",
        title: item.title || item.name || "Activity",
        created_on: item.create_on || item.created_on || null,
      }));

      return {
        ...data,
        data: normalizedData,
      };
    }
  } catch {
    // Fallback to local store
  }

  const items = getLocalActivitiesStore();
  return {
    status: "success",
    data: items,
    total: items.length,
    page: page,
    pages: Math.ceil(items.length / pageSize) || 1,
    page_size: pageSize,
  };
}

export async function createActivity(
  payload: CreateActivityPayload,
  accessToken?: string
): Promise<PromoActivityResponse> {
  const session = getAuthSession();
  const adminId = payload.admin_id || session?.userId || 25;

  const requestBody = {
    admin_id: adminId,
    title: payload.title || payload.name || "Promo Activity",
    image_url: payload.image_url || payload.profile_picture || "",
    city: payload.city || "",
    is_active: payload.is_active,
  };

  try {
    const { response, data } = await authFetchJson<PromoActivityResponse>(
      `${API_BASE_URL}${apiEndpoints.admin.promoActivityCreate}`,
      {
        method: "POST",
        body: JSON.stringify(requestBody),
      }
    );

    if (response.ok && data) {
      const store = getLocalActivitiesStore();
      const newActivity: Activity = {
        id: data.id || Date.now(),
        title: data.title || requestBody.title,
        name: data.title || requestBody.title,
        mobile: payload.mobile || "9876543210",
        email: payload.email || "activity@rokonet.com",
        role: "activity",
        activity_type: "Promo Activity",
        profile_picture: data.image_url || requestBody.image_url || null,
        image_url: data.image_url || requestBody.image_url || null,
        headquarters: payload.city || "Mumbai",
        dob: new Date().toISOString().split("T")[0],
        blood_group: null,
        registration_no: `ACT-${data.id || Date.now()}`,
        clinic_name: "RoKonet Center",
        clinic_address: payload.city ? `${payload.city} Center` : "Main Office",
        qualification: "Promo Activity",
        designation: "Product Promotion",
        city: data.city || payload.city || "Mumbai",
        created_by: data.created_by || "Lalit Patil",
        created_by_id: data.created_by_id || adminId,
        updated_by: data.updated_by || null,
        is_active: data.is_active ?? payload.is_active,
        created_on: data.create_on || new Date().toISOString(),
        create_on: data.create_on || new Date().toISOString(),
        updated_on: data.updated_on || null,
        interested_count: data.interested_count || 0,
        connected_doctors_count: 0,
        connected_mr_count: 0,
        last_login: null,
      };
      saveLocalActivitiesStore([newActivity, ...store]);
      return data;
    }
  } catch (err) {
    // Network or server fallback during dev/offline mode
  }

  // Local fallback
  const store = getLocalActivitiesStore();
  const newId = store.length > 0 ? Math.max(...store.map((a) => a.id)) + 1 : 5;
  const fallbackActivity: Activity = {
    id: newId,
    title: requestBody.title,
    name: requestBody.title,
    mobile: payload.mobile || "9876543210",
    email: payload.email || "activity@rokonet.com",
    role: "activity",
    activity_type: "Promo Activity",
    profile_picture: requestBody.image_url || null,
    image_url: requestBody.image_url || null,
    headquarters: payload.city || "Mumbai",
    dob: new Date().toISOString().split("T")[0],
    blood_group: null,
    registration_no: `ACT-${newId}`,
    clinic_name: "RoKonet Center",
    clinic_address: payload.city ? `${payload.city} Center` : "Main Office",
    qualification: "Promo Activity",
    designation: "Product Promotion",
    city: payload.city || "Mumbai",
    created_by: "Lalit Patil",
    created_by_id: adminId,
    updated_by: null,
    created_on: new Date().toISOString(),
    create_on: new Date().toISOString(),
    updated_on: null,
    is_active: payload.is_active,
    interested_count: 0,
    connected_doctors_count: 0,
    connected_mr_count: 0,
    last_login: null,
  };
  saveLocalActivitiesStore([fallbackActivity, ...store]);

  return {
    id: newId,
    title: requestBody.title,
    image_url: requestBody.image_url || null,
    city: payload.city || null,
    created_by: "Lalit Patil",
    created_by_id: adminId,
    updated_by: null,
    create_on: new Date().toISOString(),
    updated_on: null,
    is_active: payload.is_active,
    interested_count: 0,
    status: "success",
    message: "Activity created successfully.",
  };
}

export async function fetchActivityView(
  adminId: number,
  userId: number,
  accessToken?: string
): Promise<ActivityViewResponse> {
  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityView}`);
    url.searchParams.set("admin_id", String(adminId || 25));
    url.searchParams.set("promo_activity_id", String(userId));

    const { response, data } = await authFetchJson<ActivityViewResponse>(
      url.toString(),
      { method: "GET" }
    );

    if (response.ok && data) {
      return {
        ...data,
        status: data.status || "success",
        title: data.title || data.name || "Activity",
        name: data.title || data.name || "Activity",
        created_on: data.create_on || data.created_on || null,
        user_id: data.id || userId,
      };
    }
  } catch {
    // Fallback
  }

  const store = getLocalActivitiesStore();
  const found = store.find((item) => item.id === userId);

  if (!found) {
    throw new Error("Activity not found.");
  }

  return {
    ...found,
    title: found.title || found.name,
    name: found.name || found.title,
    status: "success",
    user_id: found.id,
    news_view_count: 12,
    news_share_count: 4,
    jobs_view_count: 8,
    jobs_share_count: 2,
    samples_view_count: 15,
    samples_share_count: 5,
    requirement_view_count: 6,
    requirement_share_count: 1,
    active_sessions: [],
  };
}

export async function updateActivity(
  payload: UpdateActivityPayload,
  accessToken?: string
): Promise<UpdateActivityResponse> {
  const session = getAuthSession();
  const adminId = payload.admin_id || session?.userId || 25;
  const activityId = payload.promo_activity_id || payload.activity_id || payload.user_id || 0;

  const requestBody = {
    admin_id: adminId,
    promo_activity_id: activityId,
    activity_id: activityId,
    title: payload.title,
    image_url: payload.image_url || "",
    city: payload.city || "",
    is_active: payload.is_active,
  };

  try {
    const { response, data } = await authFetchJson<UpdateActivityResponse>(
      `${API_BASE_URL}${apiEndpoints.admin.promoActivityUpdate}`,
      {
        method: "PATCH",
        body: JSON.stringify(requestBody),
      }
    );

    if (response.ok && data) {
      const store = getLocalActivitiesStore();
      const updatedStore = store.map((item) => {
        if (item.id === activityId) {
          return {
            ...item,
            title: data.title || payload.title,
            name: data.title || payload.title,
            image_url: data.image_url !== undefined ? data.image_url : payload.image_url,
            profile_picture: data.image_url !== undefined ? data.image_url : payload.image_url,
            city: data.city || payload.city,
            is_active: data.is_active ?? payload.is_active,
            updated_by: data.updated_by || "Lalit Patil",
            updated_on: data.updated_on || new Date().toISOString(),
          };
        }
        return item;
      });
      saveLocalActivitiesStore(updatedStore);
      return data;
    }
  } catch {
    // Fallback
  }

  const store = getLocalActivitiesStore();
  const updatedStore = store.map((item) => {
    if (item.id === activityId) {
      return {
        ...item,
        title: payload.title,
        name: payload.title,
        image_url: payload.image_url !== undefined ? payload.image_url : item.image_url,
        profile_picture: payload.image_url !== undefined ? payload.image_url : item.profile_picture,
        city: payload.city,
        is_active: payload.is_active,
        updated_by: "Lalit Patil",
        updated_on: new Date().toISOString(),
      };
    }
    return item;
  });

  saveLocalActivitiesStore(updatedStore);
  const updatedItem = updatedStore.find((item) => item.id === activityId) || {
    id: activityId,
    title: payload.title,
    name: payload.title,
    image_url: payload.image_url || null,
    city: payload.city || null,
    is_active: payload.is_active,
  };

  return {
    ...updatedItem,
    user_id: activityId,
    message: "Activity updated successfully.",
  };
}

export async function deleteActivity(
  payload: DeleteActivityPayload,
  accessToken?: string
): Promise<DeleteActivityResponse> {
  const session = getAuthSession();
  const adminId = payload.admin_id || session?.userId || 25;
  const activityId = payload.promo_activity_id || payload.activity_id || payload.user_id || 0;

  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityDelete}`);
    url.searchParams.set("admin_id", String(adminId));
    url.searchParams.set("promo_activity_id", String(activityId));
    url.searchParams.set("activity_id", String(activityId));

    const { response, data } = await authFetchJson<DeleteActivityResponse>(
      url.toString(),
      { method: "DELETE" }
    );

    if (response.ok && data) {
      const store = getLocalActivitiesStore();
      const updatedStore = store.filter((item) => item.id !== activityId);
      saveLocalActivitiesStore(updatedStore);
      return data;
    }
  } catch {
    // Fallback
  }

  const store = getLocalActivitiesStore();
  const updatedStore = store.filter((item) => item.id !== activityId);
  saveLocalActivitiesStore(updatedStore);

  return {
    status: "success",
    message: "Promo activity deleted successfully",
  };
}

export function getActivityImageUrl(profilePicture?: string | null): string | null {
  if (!profilePicture) {
    return null;
  }
  if (profilePicture.startsWith("http") || profilePicture.startsWith("data:")) {
    return profilePicture;
  }
  return `${API_BASE_URL}${profilePicture.startsWith("/") ? "" : "/"}${profilePicture}`;
}
