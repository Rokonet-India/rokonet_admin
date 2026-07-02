import type { ActiveSession } from "@/types/activeSession";
import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface MR {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  profile_picture: string | null;
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  qualification: string | null;
  designation: string | null;
  city: string | null;
  created_by: string | null;
  updated_by: string | null;
  is_active: number;
  created_on: string | null;
  updated_on: string | null;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  last_login?: string | null;
}

export interface MRsListResponse {
  status: string;
  data: MR[];
  message?: string;
}

export interface CreateMRPayload {
  admin_id: number;
  name: string;
  mobile: string;
  email: string;
}

export interface CreateMRResponse extends MR {
  status?: string;
  message?: string;
}

export type { ActiveSession } from "@/types/activeSession";

export interface MRViewResponse extends MR {
  status: string;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  job_count?: number;
  tour_plan_count?: number;
  sample_count?: number;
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

export interface UpdateMRPayload {
  admin_id: number;
  user_id: number;
  name: string;
  mobile: string;
  email: string;
  role: "mr";
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  qualification: string | null;
  designation: string | null;
  city: string | null;
  is_active: number;
}

export interface UpdateMRResponse extends MR {
  status?: string;
  message?: string;
}

export async function fetchMRsList(
  adminId: number,
  _accessToken?: string
): Promise<MRsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.mrsList}`);
  url.searchParams.set("admin_id", String(adminId));

  const { response, data } = await authFetchJson<MRsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load MRs");
  }

  return data;
}

export async function createMR(
  payload: CreateMRPayload,
  _accessToken?: string
): Promise<CreateMRResponse> {
  const { response, data } = await authFetchJson<CreateMRResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.mrsCreate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to create MR");
  }

  return data;
}

export async function fetchMRView(
  adminId: number,
  userId: number,
  _accessToken?: string
): Promise<MRViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.mrsView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("user_id", String(userId));

  const { response, data } = await authFetchJson<MRViewResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load MR details");
  }

  return data;
}

export async function updateMR(
  payload: UpdateMRPayload,
  _accessToken?: string
): Promise<UpdateMRResponse> {
  const { response, data } = await authFetchJson<UpdateMRResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.mrsUpdate}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to update MR");
  }

  return data;
}

export interface DeleteMRPayload {
  admin_id: number;
  user_id: number;
}

export interface DeleteMRResponse {
  status: string;
  message?: string;
}

export async function deleteMR(
  payload: DeleteMRPayload,
  _accessToken?: string
): Promise<DeleteMRResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.mrsDelete}`);
  url.searchParams.set("admin_id", String(payload.admin_id));
  url.searchParams.set("user_id", String(payload.user_id));

  const { response, data } = await authFetchJson<DeleteMRResponse>(
    url.toString(),
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete MR");
  }

  return data;
}

export interface ToggleMRStatusPayload {
  admin_id: number;
  user_id: number;
  is_active: number;
}

export interface ToggleMRStatusResponse {
  status: string;
  message?: string;
}

export async function toggleMRStatus(
  payload: ToggleMRStatusPayload,
  _accessToken?: string
): Promise<ToggleMRStatusResponse> {
  const { response, data } = await authFetchJson<ToggleMRStatusResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.mrsToggleStatus}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update MR status");
  }

  return data;
}

export function getMRImageUrl(profilePicture: string | null): string | null {
  if (!profilePicture) {
    return null;
  }
  if (profilePicture.startsWith("http")) {
    return profilePicture;
  }
  return `${API_BASE_URL}${profilePicture.startsWith("/") ? "" : "/"}${profilePicture}`;
}
