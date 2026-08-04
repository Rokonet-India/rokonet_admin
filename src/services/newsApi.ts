import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import { authFetchJson } from "@/services/apiClient";

export type NewsDateFilter = "today" | "this_month";

export interface NewsCategoriesResponse {
  status: string;
  categories: string[];
  count: number;
  message?: string;
}

export async function fetchNewsCategories(): Promise<string[]> {
  const { response, data } = await authFetchJson<NewsCategoriesResponse>(
    `${API_BASE_URL}${apiEndpoints.common.newsCategories}`,
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load news categories");
  }

  return data.categories ?? [];
}

export interface NewsItem {
  id: number;
  title: string;
  description: string;
  category: string;
  source_article_link: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_on: string;
  updated_on: string;
  mr_view_count: number | null;
  doctor_view_count: number | null;
  share_count?: number | null;
}

export interface NewsListResponse {
  status: string;
  data: NewsItem[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
  message?: string;
}

export interface NewsViewResponse extends NewsItem {
  status?: string;
  message?: string;
}

export interface FetchNewsListParams {
  adminId: number;
  page?: number;
  pageSize?: number;
  dateFilter?: NewsDateFilter;
}

export async function fetchNewsList({
  adminId,
  page = 1,
  pageSize = 10,
  dateFilter,
}: FetchNewsListParams): Promise<NewsListResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.newsList}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  if (dateFilter) {
    url.searchParams.set("date_filter", dateFilter);
  }

  const { response, data } = await authFetchJson<NewsListResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load news");
  }

  return data;
}

export async function fetchNewsView(
  adminId: number,
  newsId: number
): Promise<NewsViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.newsView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("news_id", String(newsId));

  const { response, data } = await authFetchJson<NewsViewResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to load news details");
  }

  if (data.status && data.status !== "success") {
    throw new Error(data.message || "Failed to load news details");
  }

  if (!data.id) {
    throw new Error(data.message || "Failed to load news details");
  }

  return data;
}

export interface AIGenerateNewsPayload {
  content_type: "news";
  content_text: string;
  industry_hint: string;
}

export interface AIGenerateNewsResponse {
  title: string;
  summary: string;
  content: string;
  category: string;
  key_points?: string[];
  tags?: string[];
  sentiment?: string;
  impact_level?: string;
  source?: string;
  author?: string;
  published_date?: string;
  source_article_link?: string;
  status?: string;
  message?: string;
}

export interface CreateNewsPayload {
  admin_id: number;
  title: string;
  description: string;
  category?: string;
  content_text: string;
  source_article_link: string;
}

export interface CreateNewsResponse extends NewsItem {
  status?: string;
  message?: string;
}

export async function generateNewsWithAI(
  payload: AIGenerateNewsPayload
): Promise<AIGenerateNewsResponse> {
  const { response, data } = await authFetchJson<AIGenerateNewsResponse>(
    `${API_BASE_URL}${apiEndpoints.common.aiGenerate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to generate news with AI");
  }

  if (!data.title || !data.content) {
    throw new Error(data.message || "AI did not return valid news content");
  }

  return data;
}

export async function createNews(
  payload: CreateNewsPayload
): Promise<CreateNewsResponse> {
  const { response, data } = await authFetchJson<CreateNewsResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.newsCreate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to create news");
  }

  return data;
}

export interface NewsAiGenerateSavePayload {
  admin_id: number;
  content_text: string;
  category: string;
}

export type NewsAiGenerateSaveResponse = NewsItem & {
  status?: string;
  message?: string;
};

export async function generateAndSaveNewsWithAI(
  payload: NewsAiGenerateSavePayload
): Promise<NewsAiGenerateSaveResponse> {
  const { response, data } = await authFetchJson<NewsAiGenerateSaveResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.newsAiGenerateSave}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to generate and save news");
  }

  if (data.status && data.status !== "success" && !data.id) {
    throw new Error(data.message || "Failed to generate and save news");
  }

  if (!data.id) {
    throw new Error(data.message || "Failed to generate and save news");
  }

  return data;
}

export interface UpdateNewsPayload {
  admin_id: number;
  news_id: number;
  title: string;
  description: string;
  category?: string;
  source_article_link?: string;
}

export interface UpdateNewsResponse extends NewsItem {
  status?: string;
  message?: string;
}

export async function updateNews(
  payload: UpdateNewsPayload
): Promise<UpdateNewsResponse> {
  const { response, data } = await authFetchJson<UpdateNewsResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.newsUpdate}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to update news");
  }

  return data;
}

export interface DeleteNewsPayload {
  admin_id: number;
  news_id: number;
}

export interface DeleteNewsResponse {
  status: string;
  message?: string;
}

export async function deleteNews(
  payload: DeleteNewsPayload
): Promise<DeleteNewsResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.newsDelete}`);
  url.searchParams.set("admin_id", String(payload.admin_id));
  url.searchParams.set("news_id", String(payload.news_id));

  const { response, data } = await authFetchJson<DeleteNewsResponse>(
    url.toString(),
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete news");
  }

  return data;
}
