import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface DashboardApiResponse {
  status: string;
  admin_name: string;
  total_admins: number;
  total_users: number;
  total_doctors: number;
  total_mrs: number;
  message?: string;
}

export async function fetchDashboard(
  adminId: number,
  _accessToken?: string
): Promise<DashboardApiResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.dashboard}`);
  url.searchParams.set("admin_id", String(adminId));

  const { response, data } = await authFetchJson<DashboardApiResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load dashboard data");
  }

  return data;
}
