import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface SessionLogoutDevicePayload {
  admin_id: number;
  user_id: number;
  device_id: string;
}

export interface SessionLogoutDeviceResponse {
  status: string;
  message?: string;
  revoked_count?: number;
}

export async function logoutDeviceSession(
  payload: SessionLogoutDevicePayload
): Promise<SessionLogoutDeviceResponse> {
  const { response, data } = await authFetchJson<SessionLogoutDeviceResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.sessionLogoutDevice}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to logout device session");
  }

  return data;
}
