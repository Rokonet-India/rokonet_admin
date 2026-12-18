import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import type { ActiveSession } from "@/types/activeSession";
import { authFetchJson } from "@/services/apiClient";
import { requireAdminId } from "@/services/authSession";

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

function activityTitle(item: { title?: string | null; name?: string | null }) {
  return item.title || item.name || "Activity";
}

export async function fetchActivitiesList(
  adminId: number,
  page: number = 1,
  pageSize: number = 10
): Promise<ActivitiesListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityList}`);
  url.searchParams.set("admin_id", String(requireAdminId(adminId)));
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  const { response, data } = await authFetchJson<ActivitiesListResponse>(url.toString(), { method: "GET" });
  if (!response.ok || data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error(data.message || "Failed to load activities");
  }
  return {
    ...data,
    data: data.data.map((item) => ({
      ...item,
      name: activityTitle(item),
      title: activityTitle(item),
      created_on: item.create_on || item.created_on || null,
    })),
  };
}

export async function createActivity(
  payload: CreateActivityPayload,
): Promise<PromoActivityResponse> {
  const { response, data } = await authFetchJson<PromoActivityResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.promoActivityCreate}`,
    {
      method: "POST",
      body: JSON.stringify({
        admin_id: requireAdminId(payload.admin_id),
        title: payload.title || payload.name || "Promo Activity",
        image_url: payload.image_url || payload.profile_picture || "",
        city: payload.city || "",
        is_active: payload.is_active,
      }),
    }
  );
  if (!response.ok) {
    throw new Error(data.message || "Failed to create activity");
  }
  return data;
}

export async function fetchActivityView(
  adminId: number,
  userId: number,
): Promise<ActivityViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityView}`);
  url.searchParams.set("admin_id", String(requireAdminId(adminId)));
  url.searchParams.set("promo_activity_id", String(userId));

  const { response, data } = await authFetchJson<ActivityViewResponse>(url.toString(), { method: "GET" });
  if (!response.ok) {
    throw new Error(data.message || "Failed to load activity");
  }
  return {
    ...data,
    status: data.status || "success",
    title: activityTitle(data),
    name: activityTitle(data),
    created_on: data.create_on || data.created_on || null,
    user_id: data.id || userId,
  };
}

export async function updateActivity(
  payload: UpdateActivityPayload,
): Promise<UpdateActivityResponse> {
  const activityId = payload.promo_activity_id || payload.activity_id || payload.user_id || 0;
  const { response, data } = await authFetchJson<UpdateActivityResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.promoActivityUpdate}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        admin_id: requireAdminId(payload.admin_id),
        promo_activity_id: activityId,
        activity_id: activityId,
        title: payload.title,
        image_url: payload.image_url || "",
        city: payload.city || "",
        is_active: payload.is_active,
      }),
    }
  );
  if (!response.ok) {
    throw new Error(data.message || "Failed to update activity");
  }
  return data;
}

export async function deleteActivity(
  payload: DeleteActivityPayload,
): Promise<DeleteActivityResponse> {
  const activityId = payload.promo_activity_id || payload.activity_id || payload.user_id || 0;
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.promoActivityDelete}`);
  url.searchParams.set("admin_id", String(requireAdminId(payload.admin_id)));
  url.searchParams.set("promo_activity_id", String(activityId));
  url.searchParams.set("activity_id", String(activityId));

  const { response, data } = await authFetchJson<DeleteActivityResponse>(url.toString(), { method: "DELETE" });
  if (!response.ok) {
    throw new Error(data.message || "Failed to delete activity");
  }
  return data;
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
