import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface AdminListItem {
  id: number;
  name: string;
  email: string | null;
  mobile: string;
  role: string;
  is_active: boolean;
  is_super_admin: boolean;
  image: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminsListResponse {
  status: string;
  data: AdminListItem[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
  message?: string;
}

export interface FetchAdminsListParams {
  adminId: number;
  page?: number;
  pageSize?: number;
}

export function normalizeAdminIsActive(isActive: boolean | number) {
  if (typeof isActive === "boolean") {
    return isActive ? 1 : 0;
  }

  return isActive === 1 ? 1 : 0;
}

export async function fetchAdminsList({
  adminId,
  page = 1,
  pageSize = 10,
}: FetchAdminsListParams): Promise<AdminsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.adminListView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  const { response, data } = await authFetchJson<AdminsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load admins");
  }

  return data;
}

export interface AdminViewResponse {
  status: string;
  id: number;
  name: string;
  email: string | null;
  mobile: string;
  role: string;
  is_active: boolean;
  is_super_admin: boolean;
  image: string | null;
  created_at: string | null;
  updated_at: string | null;
  message?: string;
}

export async function fetchAdminView(
  adminId: number,
  userId: number
): Promise<AdminViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.adminView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("user_id", String(userId));

  const { response, data } = await authFetchJson<AdminViewResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load admin details");
  }

  if (!data.id) {
    throw new Error(data.message || "Failed to load admin details");
  }

  return data;
}

export interface UpdateAdminPayload {
  admin_id: number;
  user_id: number;
  name: string;
  email?: string | null;
  is_active: boolean;
  profile_image?: string | null;
}

export interface UpdateAdminResponse extends AdminViewResponse {
  message?: string;
}

export async function updateAdmin(
  payload: UpdateAdminPayload
): Promise<UpdateAdminResponse> {
  const { response, data } = await authFetchJson<UpdateAdminResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.adminEdit}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update admin");
  }

  return data;
}

export interface CreateAdminPayload {
  admin_id: number;
  name: string;
  email?: string | null;
  mobile: string;
  is_active: boolean;
  profile_image?: string | null;
}

export interface CreateAdminResponse {
  status: string;
  id: number;
  message?: string;
}

export async function createAdmin(
  payload: CreateAdminPayload
): Promise<CreateAdminResponse> {
  const { response, data } = await authFetchJson<CreateAdminResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.adminCreate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to create admin");
  }

  return data;
}

export interface DeleteAdminPayload {
  admin_id: number;
  user_id: number;
}

export interface DeleteAdminResponse {
  status: string;
  message?: string;
}

export async function deleteAdmin(
  payload: DeleteAdminPayload,
  _accessToken?: string
): Promise<DeleteAdminResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.adminDelete}`);
  url.searchParams.set("admin_id", String(payload.admin_id));
  url.searchParams.set("user_id", String(payload.user_id));

  const { response, data } = await authFetchJson<DeleteAdminResponse>(
    url.toString(),
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete admin");
  }

  return data;
}

export function getAdminImageUrl(image: string | null): string | null {
  if (!image) {
    return null;
  }

  if (image.startsWith("http")) {
    return image;
  }

  return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}
