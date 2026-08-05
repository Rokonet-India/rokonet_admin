import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface DbTableStat {
  table: string;
  total: number;
  active: number;
  inactive: number;
}

export interface DbTableStatsResponse {
  status: string;
  tables: DbTableStat[];
  message?: string;
}

export async function fetchDbTableStats(
  adminId: number
): Promise<DbTableStatsResponse> {
  const { response, data } = await authFetchJson<DbTableStatsResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.dbTableStats}`,
    {
      method: "POST",
      body: JSON.stringify({ admin_id: adminId }),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load statistics");
  }

  return data;
}

export function formatTableName(table: string): string {
  return table
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
