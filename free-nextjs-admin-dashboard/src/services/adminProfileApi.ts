import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface AdminUser {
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
  created_by: number | null;
  updated_by: number | null;
  is_active: number;
  created_on: string;
  updated_on: string;
}

export interface AdminProfileApiResponse {
  status: string;
  user: AdminUser;
  message?: string;
}

export async function fetchAdminProfile(
  adminId: number,
  _accessToken?: string
): Promise<AdminProfileApiResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.profile}`);
  url.searchParams.set("admin_id", String(adminId));

  const { response, data } = await authFetchJson<AdminProfileApiResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load profile data");
  }

  return data;
}

export interface UpdateAdminProfilePayload {
  admin_id: number;
  name: string;
  email: string;
  mobile: string;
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
}

export async function updateAdminProfile(
  payload: UpdateAdminProfilePayload
): Promise<AdminProfileApiResponse> {
  const { response, data } = await authFetchJson<AdminProfileApiResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.profile}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update profile");
  }

  return data;
}

export function getAdminProfileImageUrl(
  profilePicture: string | null | undefined
): string | null {
  if (!profilePicture) {
    return null;
  }
  if (profilePicture.startsWith("http")) {
    return profilePicture;
  }
  return `${API_BASE_URL}${profilePicture.startsWith("/") ? "" : "/"}${profilePicture}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return (
    parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}
