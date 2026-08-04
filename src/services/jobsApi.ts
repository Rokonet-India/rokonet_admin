import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export interface JobListItem {
  id: number;
  title: string;
  company: string;
  location: string | null;
  posted_by: string | null;
  job_type: string | null;
  description?: string | null;
  is_active: number | boolean;
  view_count?: number | null;
  share_count?: number | null;
  created_by?: string | null;
  updated_by?: string | null;
  created_on?: string | null;
  updated_on?: string | null;
}

export interface JobsListResponse {
  status: string;
  data: JobListItem[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
  message?: string;
}

export interface FetchJobsListParams {
  adminId: number;
  page?: number;
  pageSize?: number;
}

export function normalizeJobIsActive(isActive: boolean | number) {
  if (typeof isActive === "boolean") {
    return isActive ? 1 : 0;
  }

  return isActive === 1 ? 1 : 0;
}

export async function fetchJobsList({
  adminId,
  page = 1,
  pageSize = 10,
}: FetchJobsListParams): Promise<JobsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.jobsList}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  const { response, data } = await authFetchJson<JobsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load jobs");
  }

  return data;
}

export interface JobContact {
  name: string;
  number: string;
}

export interface CreateJobPayload {
  title: string;
  description: string;
  location: string;
  salary: number;
  company: string;
  experience: string;
  contact_1: JobContact;
  contact_2: JobContact;
  contact_3: JobContact;
  contact_4: JobContact;
  headquater: string;
  qualification: string;
  speciallity: string;
  division: string;
  is_active: number;
}

export interface CreateJobData {
  id: number;
  title: string;
  description: string;
  location: string;
  salary: number;
  company: string;
  experience: string;
  contact_1: JobContact;
  contact_2: JobContact;
  contact_3: JobContact;
  contact_4: JobContact;
  headquater: string;
  qualification: string;
  speciallity: string;
  division: string;
  is_active: number;
  is_owner?: boolean;
  created_by?: string | null;
  updated_by?: string | null;
  created_on?: string | null;
  updated_on?: string | null;
}

export interface CreateJobResponse {
  status: string;
  message?: string;
  data: CreateJobData;
}

export interface AIGenerateJobPayload {
  content_type: "job";
  content_text: string;
}

export interface AIGenerateJobData {
  title: string;
  description: string;
  location: string | null;
  salary: number;
  company: string | null;
  experience: string | null;
  contact_1: JobContact | null;
  contact_2: JobContact | null;
  contact_3: JobContact | null;
  contact_4: JobContact | null;
  headquater: string | null;
  qualification: string | null;
  speciallity: string | null;
  division: string | null;
  is_active: number;
}

export interface AIGenerateJobResponse {
  status: string;
  content_type: string;
  message?: string;
  data: AIGenerateJobData;
}

export async function generateJobWithAI(
  payload: AIGenerateJobPayload
): Promise<AIGenerateJobData> {
  const { response, data } = await authFetchJson<AIGenerateJobResponse>(
    `${API_BASE_URL}${apiEndpoints.common.aiGenerate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to generate job with AI");
  }

  if (!data.data?.title && !data.data?.description) {
    throw new Error(data.message || "AI did not return valid job content");
  }

  return data.data;
}

export async function createJob(
  payload: CreateJobPayload
): Promise<CreateJobResponse> {
  const { response, data } = await authFetchJson<CreateJobResponse>(
    `${API_BASE_URL}${apiEndpoints.common.createJob}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to create job");
  }

  if (!data.data?.id) {
    throw new Error(data.message || "Failed to create job");
  }

  return data;
}

export interface JobPermissions {
  listview: boolean;
  view: boolean;
  update: boolean;
  delete: boolean;
}

export interface JobViewResponse extends CreateJobData {
  permissions?: JobPermissions;
  status?: string;
  message?: string;
}

export async function fetchJobView(jobId: number): Promise<JobViewResponse> {
  const { response, data } = await authFetchJson<JobViewResponse>(
    `${API_BASE_URL}${apiEndpoints.common.viewJob}/${jobId}`,
    { method: "GET" }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to load job details");
  }

  if (data.status && data.status !== "success") {
    throw new Error(data.message || "Failed to load job details");
  }

  if (!data.id) {
    throw new Error(data.message || "Failed to load job details");
  }

  return data;
}

export type UpdateJobPayload = CreateJobPayload;

export interface UpdateJobResponse {
  status: string;
  message?: string;
  data: CreateJobData;
}

export async function updateJob(
  jobId: number,
  payload: UpdateJobPayload
): Promise<UpdateJobResponse> {
  const { response, data } = await authFetchJson<UpdateJobResponse>(
    `${API_BASE_URL}${apiEndpoints.common.editJob}/${jobId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update job");
  }

  if (!data.data?.id) {
    throw new Error(data.message || "Failed to update job");
  }

  return data;
}

export interface DeleteJobResponse {
  status: string;
  message?: string;
}

export async function deleteJob(jobId: number): Promise<DeleteJobResponse> {
  const { response, data } = await authFetchJson<DeleteJobResponse>(
    `${API_BASE_URL}${apiEndpoints.common.deleteJob}/${jobId}`,
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete job");
  }

  return data;
}
