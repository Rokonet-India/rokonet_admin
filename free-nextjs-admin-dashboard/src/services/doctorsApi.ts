import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import type { ActiveSession } from "@/types/activeSession";
import { authFetchJson } from "@/services/apiClient";

export interface Doctor {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  profile_picture: string | null;
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  registration_no: string | null;
  clinic_name: string | null;
  clinic_address: string | null;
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

export interface DoctorsListResponse {
  status: string;
  data: Doctor[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
  message?: string;
}

export interface CreateDoctorPayload {
  admin_id: number;
  name: string;
  mobile: string;
  email: string;
  role: "doctor";
  is_active: number;
  profile_picture?: string;
}

export interface CreateDoctorResponse extends Doctor {
  user_id?: number;
  message?: string;
}

export interface DoctorViewResponse extends Doctor {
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

export interface UpdateDoctorPayload {
  admin_id: number;
  user_id: number;
  name: string;
  mobile: string;
  email: string;
  role: "doctor";
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  registration_no: string | null;
  clinic_name: string | null;
  clinic_address: string | null;
  qualification: string | null;
  designation: string | null;
  city: string | null;
  is_active: number;
}

export interface UpdateDoctorResponse extends Doctor {
  user_id?: number;
  message?: string;
}

export async function fetchDoctorsList(
  adminId: number,
  _accessToken?: string
): Promise<DoctorsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsList}`);
  url.searchParams.set("admin_id", String(adminId));

  const { response, data } = await authFetchJson<DoctorsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load doctors");
  }

  return data;
}

export async function createDoctor(
  payload: CreateDoctorPayload,
  _accessToken?: string
): Promise<CreateDoctorResponse> {
  const { response, data } = await authFetchJson<CreateDoctorResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsCreate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to create doctor");
  }

  return data;
}

export async function fetchDoctorView(
  adminId: number,
  userId: number,
  _accessToken?: string
): Promise<DoctorViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("user_id", String(userId));

  const { response, data } = await authFetchJson<DoctorViewResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load doctor details");
  }

  return data;
}

export async function updateDoctor(
  payload: UpdateDoctorPayload,
  _accessToken?: string
): Promise<UpdateDoctorResponse> {
  const { response, data } = await authFetchJson<UpdateDoctorResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsUpdate}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to update doctor");
  }

  return data;
}

export interface DeleteDoctorPayload {
  admin_id: number;
  user_id: number;
}

export interface DeleteDoctorResponse {
  status: string;
  message?: string;
}

export async function deleteDoctor(
  payload: DeleteDoctorPayload,
  _accessToken?: string
): Promise<DeleteDoctorResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsDelete}`);
  url.searchParams.set("admin_id", String(payload.admin_id));
  url.searchParams.set("user_id", String(payload.user_id));

  const { response, data } = await authFetchJson<DeleteDoctorResponse>(
    url.toString(),
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete doctor");
  }

  return data;
}

export interface ToggleDoctorStatusPayload {
  admin_id: number;
  user_id: number;
  is_active: number;
}

export interface ToggleDoctorStatusResponse {
  status: string;
  message?: string;
}

export async function toggleDoctorStatus(
  payload: ToggleDoctorStatusPayload,
  _accessToken?: string
): Promise<ToggleDoctorStatusResponse> {
  const { response, data } = await authFetchJson<ToggleDoctorStatusResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsToggleStatus}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update doctor status");
  }

  return data;
}

export function getDoctorImageUrl(profilePicture: string | null): string | null {
  if (!profilePicture) {
    return null;
  }
  if (profilePicture.startsWith("http")) {
    return profilePicture;
  }
  return `${API_BASE_URL}${profilePicture.startsWith("/") ? "" : "/"}${profilePicture}`;
}
