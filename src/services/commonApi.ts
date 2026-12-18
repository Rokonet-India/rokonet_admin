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

export interface StatesResponse {
  status: string;
  country: string;
  states: string[];
  count: number;
}

export async function fetchStatesList(): Promise<StatesResponse> {
  const { response, data } = await authFetchJson<StatesResponse>(
    `${API_BASE_URL}${apiEndpoints.common.statesLocation}`,
    { method: "GET" }
  );
  if (!response.ok || data.status !== "success" || !Array.isArray(data.states)) {
    throw new Error("Failed to load states");
  }
  return data;
}

export interface CitiesByStateResponse {
  status: string;
  country: string;
  state: string;
  cities: string[];
  count: number;
}

export async function fetchCitiesByState(
  state: string
): Promise<CitiesByStateResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.common.citiesByStateLocation}`);
  url.searchParams.set("state", state);

  const { response, data } = await authFetchJson<CitiesByStateResponse>(url.toString(), { method: "GET" });
  if (!response.ok || data.status !== "success" || !Array.isArray(data.cities)) {
    throw new Error("Failed to load cities");
  }
  return data;
}
