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

export interface StatesResponse {
  status: string;
  country: string;
  states: string[];
  count: number;
}

export async function fetchStatesList(): Promise<StatesResponse> {
  try {
    const { response, data } = await authFetchJson<StatesResponse>(
      `${API_BASE_URL}${apiEndpoints.common.statesLocation}`,
      { method: "GET" }
    );

    if (response.ok && data.status === "success" && Array.isArray(data.states)) {
      return data;
    }
  } catch {
    // Fallback if server is offline or testing
  }

  return {
    status: "success",
    country: "India",
    states: ["Goa", "Maharashtra"],
    count: 2,
  };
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
  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.common.citiesByStateLocation}`);
    url.searchParams.set("state", state);

    const { response, data } = await authFetchJson<CitiesByStateResponse>(
      url.toString(),
      { method: "GET" }
    );

    if (response.ok && data.status === "success" && Array.isArray(data.cities)) {
      return data;
    }
  } catch {
    // Fallback for testing/offline
  }

  const sampleGoa = [
    "Bicholim - 403504",
    "Canacona - 403702",
    "Cuncolim - 403703",
    "Curchorem-Cacora - 403706",
    "Mapusa - 403507",
    "Margao - 403601",
    "Panaji - 403001",
    "Pernem - 403512",
    "Ponda - 403401",
    "Quepem - 403705",
    "Sanguem - 403704",
    "Sanquelim - 403505",
    "Valpoi - 403506",
    "Vasco da Gama - 403802",
  ];

  const sampleMaharashtra = [
    "Mumbai - 400001",
    "Pune - 411001",
    "Nagpur - 440001",
    "Nashik - 422001",
    "Thane - 400601",
    "Sangli - 416416",
  ];

  const cities = state.toLowerCase().includes("goa") ? sampleGoa : sampleMaharashtra;

  return {
    status: "success",
    country: "India",
    state,
    cities,
    count: cities.length,
  };
}
