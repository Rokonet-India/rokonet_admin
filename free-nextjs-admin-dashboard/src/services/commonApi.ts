import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface UpdateActiveStatusPayload {
  user_id: number;
  is_active: number;
}

export interface UpdateActiveStatusResponse {
  status: string;
  message?: string;
  data?: {
    user_id: number;
    is_active: number;
  };
}

export async function updateActiveStatus(
  payload: UpdateActiveStatusPayload,
  _accessToken?: string
): Promise<UpdateActiveStatusResponse> {
  const { response, data } = await authFetchJson<UpdateActiveStatusResponse>(
    `${API_BASE_URL}${apiEndpoints.common.updateActiveStatus}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update active status");
  }

  return data;
}
