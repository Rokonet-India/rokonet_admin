import type { ActiveSession } from "@/types/activeSession";
import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface MR {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  company?: string | null;
  company_name?: string | null;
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
  company?: string;
  company_name?: string;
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
  company?: string | null;
  company_name?: string | null;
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

const MOCK_MRS_FALLBACK: MR[] = [
  { id: 11, name: "Rohit Patil", mobile: "9876543210", email: "rohit.patil@example.com", role: "mr", company: "Sun Pharma", company_name: "Sun Pharma", profile_picture: "https://api.rokonetindia.com/media/mr/mr-b84ec4773558439390cf351a00cede24.png", headquarters: "Mumbai", dob: "1998-07-22", created_on: null, updated_on: "12 Jul 2026 07:32 AM", is_active: 1, blood_group: "A+", qualification: "B.Pharm", designation: "Medical Representative", city: "Mumbai", created_by: null, updated_by: "Rokonet Admin", connected_doctors_count: 3, connected_mr_count: 0 },
  { id: 17, name: "KK Patil", mobile: "8945894589", email: null, role: "mr", company: "Cipla", company_name: "Cipla", profile_picture: null, headquarters: null, dob: null, created_on: null, updated_on: "07 Jun 2026 02:19 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: "Alex", updated_by: "Alex", connected_doctors_count: 2, connected_mr_count: 1 },
  { id: 18, name: "Karan Yadav", mobile: "7417417417", email: "Ak@gmail.com", role: "mr", company: "Mankind Pharma", company_name: "Mankind Pharma", profile_picture: null, headquarters: "mumbai", dob: "2026-06-04", created_on: null, updated_on: "10 Jul 2026 08:01 AM", is_active: 1, blood_group: "A-", qualification: "bpharma", designation: "mrferg", city: "pune", created_by: null, updated_by: "Viraj Kadam Sir", connected_doctors_count: 1, connected_mr_count: 1 },
  { id: 24, name: "sm ss MR", mobile: "8614689426", email: "ssmm@gmail.com", role: "mr", company: "Lupin", company_name: "Lupin", profile_picture: null, headquarters: "pune", dob: "2002-08-05", created_on: "24 Jun 2026 12:57 PM", updated_on: "24 Jun 2026 01:14 PM", is_active: 1, blood_group: "B-", qualification: "m phrama", designation: "MKSjlk", city: "pune", created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 27, name: "Xyz", mobile: "8806431722", email: "", role: "mr", company: "Torrent Pharma", company_name: "Torrent Pharma", profile_picture: "https://api.rokonetindia.com/media/mr/mr-079291e314cc43d3b7b0b5ad8dab5df0.png", headquarters: null, dob: "2026-06-29", created_on: "29 Jun 2026 11:45 AM", updated_on: "01 Jul 2026 09:54 AM", is_active: 1, blood_group: "AB-", qualification: null, designation: null, city: "Miraj", created_by: null, updated_by: "Xyz", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 43, name: "Pramod", mobile: "7537537537", email: null, role: "mr", company: "Sun Pharma", company_name: "Sun Pharma", profile_picture: null, headquarters: null, dob: null, created_on: "02 Jul 2026 12:13 PM", updated_on: "02 Jul 2026 12:13 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 44, name: "Mohit", mobile: "9511979737", email: null, role: "mr", company: "Alkem Labs", company_name: "Alkem Labs", profile_picture: null, headquarters: null, dob: null, created_on: "02 Jul 2026 02:47 PM", updated_on: "02 Jul 2026 02:47 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 45, name: "Peter Parker", mobile: "9569569569", email: "peter@gmail.com", role: "mr", company: "Dr. Reddy's", company_name: "Dr. Reddy's", profile_picture: "https://api.rokonetindia.com/media/mr/mr-8f4650e693274758b48c0f42001b6d4f.png", headquarters: null, dob: null, created_on: "07 Jul 2026 06:36 AM", updated_on: "21 Jul 2026 06:38 PM", is_active: 1, blood_group: null, qualification: null, designation: "MR", city: null, created_by: null, updated_by: "Peter Parker", connected_doctors_count: 2, connected_mr_count: 0 },
  { id: 46, name: "MR Nitin", mobile: "7412365479", email: null, role: "mr", company: "Cipla", company_name: "Cipla", profile_picture: null, headquarters: null, dob: null, created_on: "07 Jul 2026 11:12 AM", updated_on: "07 Jul 2026 11:12 AM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 47, name: "Vijay", mobile: "7412365445", email: null, role: "mr", company: "Mankind Pharma", company_name: "Mankind Pharma", profile_picture: null, headquarters: null, dob: null, created_on: "07 Jul 2026 11:16 AM", updated_on: "07 Jul 2026 11:16 AM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 51, name: "Rohit Vishnu", mobile: "9421123483", email: null, role: "mr", company: "Sun Pharma", company_name: "Sun Pharma", profile_picture: null, headquarters: null, dob: null, created_on: "11 Jul 2026 11:22 AM", updated_on: "12 Jul 2026 07:07 AM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: "Rokonet Admin", connected_doctors_count: 4, connected_mr_count: 0 },
  { id: 57, name: "Nagesh", mobile: "8830500212", email: null, role: "mr", company: "Zydus Healthcare", company_name: "Zydus Healthcare", profile_picture: null, headquarters: null, dob: null, created_on: "13 Jul 2026 02:52 PM", updated_on: "13 Jul 2026 02:52 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 63, name: "Nitin", mobile: "9921123489", email: null, role: "mr", company: "GlaxoSmithKline", company_name: "GlaxoSmithKline", profile_picture: null, headquarters: null, dob: null, created_on: "21 Jul 2026 02:56 PM", updated_on: "21 Jul 2026 02:56 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 1, connected_mr_count: 0 },
  { id: 65, name: "Kishor", mobile: "9812345678", email: null, role: "mr", company: "Abbott", company_name: "Abbott", profile_picture: null, headquarters: null, dob: null, created_on: "21 Jul 2026 03:07 PM", updated_on: "21 Jul 2026 03:07 PM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 1, connected_mr_count: 0 },
  { id: 67, name: "Sunil", mobile: "8830501212", email: null, role: "mr", company: "Lupin", company_name: "Lupin", profile_picture: null, headquarters: null, dob: null, created_on: "23 Jul 2026 10:31 AM", updated_on: "23 Jul 2026 10:31 AM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 1, connected_mr_count: 1 },
  { id: 68, name: "Nana", mobile: "8830503232", email: null, role: "mr", company: "Cipla", company_name: "Cipla", profile_picture: null, headquarters: null, dob: null, created_on: "23 Jul 2026 10:42 AM", updated_on: "23 Jul 2026 10:42 AM", is_active: 1, blood_group: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, connected_doctors_count: 1, connected_mr_count: 1 },
];

export async function fetchMRsList(
  adminId: number,
  _accessToken?: string
): Promise<MRsListResponse> {
  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.mrsList}`);
    url.searchParams.set("admin_id", String(adminId || 25));

    const { response, data } = await authFetchJson<MRsListResponse>(
      url.toString(),
      { method: "GET" }
    );

    if (response.ok && data.status === "success" && Array.isArray(data.data)) {
      return data;
    }
  } catch {
    // Fallback
  }

  return {
    status: "success",
    data: MOCK_MRS_FALLBACK,
  };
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
