export const API_BASE_URL = "https://api.rokonetindia.com";

export const apiEndpoints = {
  auth: {
    signup: "/common/user/signup",
    login: "/common/user/login",
    logout: "/common/user/logout",
    refresh: "/common/auth/refresh",
  },
  common: {
    aiGenerate: "/common/ai_generate",
  },
  admin: {
    dashboard: "/admin/dashboard",
    profile: "/admin/admin_profile",
    doctorsList: "/admin/doctors_list",
    doctorsCreate: "/admin/doctors_create",
    doctorsView: "/admin/doctors_view",
    doctorsUpdate: "/admin/doctors_update",
    doctorsDelete: "/admin/doctors_delete",
    mrsList: "/admin/mrs_list",
    mrsCreate: "/admin/mrs_create",
    mrsView: "/admin/mrs_view",
    mrsUpdate: "/admin/mrs_update",
    mrsDelete: "/admin/mrs_delete",
    newsList: "/admin/news_list",
    newsView: "/admin/news_view",
    newsCreate: "/admin/news_create",
    newsUpdate: "/admin/news_update",
    newsDelete: "/admin/news_delete",
    dbTableStats: "/admin/db_table_stats",
  },
} as const;
