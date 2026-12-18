import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";
import { requireAdminId } from "@/services/authSession";

export interface NotificationItem {
  id: number;
  title: string;
  module_name: string;
  mrs?: string[];
  doctors?: string[];
  states?: string[];
  cities?: string[];
  created_by?: string | null;
  created_by_id?: number | null;
  created_on: string;
  sent_count?: number;
}

export interface NotificationsListResponse {
  status: string;
  data: NotificationItem[];
  total: number;
  message?: string;
}

export interface SendNotificationPayload {
  admin_id: number;
  title: string;
  message?: string;
  module_name: string;
  mrs: string[];
  doctors: string[];
  states: string[];
  cities: string[];
}

export interface SendNotificationResponse {
  status: string;
  message?: string;
  cities?: string;
  mr_ids?: string;
  doctor_ids?: string;
  recipient_count?: number;
  mr_count?: number;
  doctor_count?: number;
  id?: number;
}

export async function fetchNotificationsList(
  adminId: number,
): Promise<NotificationsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.notificationsList}`);
  url.searchParams.set("admin_id", String(requireAdminId(adminId)));

  const { response, data } = await authFetchJson<NotificationsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error(data.message || "Failed to load notifications");
  }
  return data;
}

export async function sendNotification(
  payload: SendNotificationPayload,
): Promise<SendNotificationResponse> {
  const adminId = requireAdminId(payload.admin_id);

  const citiesFormatted =
    !payload.cities || payload.cities.includes("all") || payload.cities.length === 0
      ? "all"
      : payload.cities.join(",");

  const mrIdsFormatted =
    !payload.mrs || payload.mrs.includes("all") || payload.mrs.length === 0
      ? "all"
      : payload.mrs.join(",");

  const doctorIdsFormatted =
    !payload.doctors || payload.doctors.includes("all") || payload.doctors.length === 0
      ? "all"
      : payload.doctors.join(",");

  const requestBody = {
    admin_id: adminId,
    title: payload.title,
    message: payload.message || payload.title,
    module: (payload.module_name || "general").toLowerCase(),
    cities: citiesFormatted,
    mr_ids: mrIdsFormatted,
    doctor_ids: doctorIdsFormatted,
  };

  const { response, data } = await authFetchJson<SendNotificationResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.notificationsCreate}`,
    {
      method: "POST",
      body: JSON.stringify(requestBody),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to send notification");
  }
  return data;
}
