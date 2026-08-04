import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import type { ActiveSession } from "@/types/activeSession";
import { authFetchJson } from "@/services/apiClient";

export interface Doctor {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  profile_picture: string | null;
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  registration_no: string | null;
  clinic_name: string | null;
  clinic_address: string | null;
  company_name?: string | null;
  qualification: string | null;
  designation: string | null;
  city: string | null;
  created_by: string | null;
  updated_by: string | null;
  is_active: number;
  created_on: string | null;
  updated_on: string | null;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  last_login?: string | null;
}

export interface DoctorsListResponse {
  status: string;
  data: Doctor[];
  total?: number;
  page?: number;
  pages?: number;
  page_size?: number;
  message?: string;
}

export interface CreateDoctorPayload {
  admin_id: number;
  name: string;
  mobile: string;
  email: string;
  role: "doctor";
  is_active: number;
  profile_picture?: string;
}

export interface CreateDoctorResponse extends Doctor {
  user_id?: number;
  message?: string;
}

export interface DoctorViewResponse extends Doctor {
  status: string;
  user_id?: number;
  connected_doctors_count?: number;
  connected_mr_count?: number;
  requirement_count?: number;
  job_count?: number;
  news_view_count?: number | null;
  news_share_count?: number | null;
  jobs_view_count?: number | null;
  jobs_share_count?: number | null;
  samples_view_count?: number | null;
  samples_share_count?: number | null;
  requirement_view_count?: number | null;
  requirement_share_count?: number | null;
  last_login?: string | null;
  active_sessions?: ActiveSession[];
  message?: string;
}

export interface UpdateDoctorPayload {
  admin_id: number;
  user_id: number;
  name: string;
  mobile: string;
  email: string;
  role: "doctor";
  headquarters: string | null;
  dob: string | null;
  blood_group: string | null;
  registration_no: string | null;
  clinic_name: string | null;
  clinic_address: string | null;
  qualification: string | null;
  designation: string | null;
  city: string | null;
  is_active: number;
}

export interface UpdateDoctorResponse extends Doctor {
  user_id?: number;
  message?: string;
}

const MOCK_DOCTORS_FALLBACK: Doctor[] = [
  { id: 3, name: "Seed Doctor 1", mobile: "7777700001", email: "seed-doctor-1@example.com", role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: "fgftyg", clinic_address: null, company_name: null, qualification: "gygyunh", designation: "hfygtuygnk", city: "ytgytbfjt", created_by: null, updated_by: null, is_active: 0, created_on: "05 Jun 2026 05:04 PM", updated_on: "24 Jun 2026 12:19 PM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 4, name: "Seed Doctor 2", mobile: "7777700002", email: "seed-doctor-2@example.com", role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, is_active: 0, created_on: "05 Jun 2026 05:04 PM", updated_on: "05 Jun 2026 05:04 PM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 21, name: "Mr Kadam", mobile: "8195463846", email: "kadam2345@gmail.com", role: "doctor", profile_picture: "/media/doctor/doctor-62bfb2bfdec24d3eafbce89fa7181192.png", headquarters: "Mumbai", dob: "1998-07-26", blood_group: "A-", registration_no: "742HM899856", clinic_name: "mm ss clinic", clinic_address: "near mk road pune", company_name: null, qualification: "MBBS", designation: "physician", city: "Pune", created_by: null, updated_by: null, is_active: 0, created_on: "23 Jun 2026 02:38 PM", updated_on: "12 Jul 2026 11:27 AM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 2, name: "Dr. Amit Kulkarni", mobile: "9823012345", email: "dr.amit.kulkarni@example.com", role: "doctor", profile_picture: null, headquarters: "Pune", dob: "1985-03-12", blood_group: "O+", registration_no: "MHMC12345", clinic_name: "Kulkarni Multispeciality Clinic", clinic_address: "45, FC Road, Shivajinagar, Pune, Maharashtra", company_name: null, qualification: "MBBS, MD (Medicine)", designation: "Consultant Physician", city: "Pune", created_by: null, updated_by: "Viraj Kadam Sir", is_active: 1, created_on: null, updated_on: "30 Jun 2026 12:23 PM", connected_doctors_count: 2, connected_mr_count: 1 },
  { id: 12, name: "Dr. Max", mobile: "7897897897", email: "max@doctor.com", role: "doctor", profile_picture: "/media/doctor/doctor-ffa8d6ed1e3e4955bdf33e55a0280060.png", headquarters: "Pune", dob: "1995-05-16", blood_group: "O-", registration_no: "DOC2022", clinic_name: "Apolo Hospital", clinic_address: "Shivajinagar, Pune", company_name: null, qualification: "MD", designation: "Neurosurgeon", city: "Pune", created_by: null, updated_by: "Viraj Kadam Sir", is_active: 1, created_on: null, updated_on: "01 Jul 2026 09:37 AM", connected_doctors_count: 1, connected_mr_count: 2 },
  { id: 14, name: "mm joshi", mobile: "8528528528", email: null, role: "doctor", profile_picture: "/media/doctor/doctor-c2fa9a0581e24adabc75bf77d9c65072.png", headquarters: null, dob: null, blood_group: "O+", registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: "Ahmedabad", created_by: null, updated_by: "mm joshi", is_active: 1, created_on: null, updated_on: "14 Jul 2026 10:46 AM", connected_doctors_count: 1, connected_mr_count: 5 },
  { id: 15, name: "Demo Doctor", mobile: "8888888888", email: "doctor@rokomedpharma.in", role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: "Viraj Kadam Sir", is_active: 1, created_on: null, updated_on: "02 Jul 2026 02:49 PM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 32, name: "Dr. Strange", mobile: "9519519519", email: "strange@gmail.com", role: "doctor", profile_picture: null, headquarters: "Mumbai", dob: "1995-07-01", blood_group: "O+", registration_no: "DOC2026", clinic_name: "Home Hospital", clinic_address: "At Pune, Shivajinagar", company_name: null, qualification: "MBBS", designation: "Neurosergen", city: "Indore", created_by: "Viraj Kadam Sir", updated_by: "Viraj Kadam Sir", is_active: 1, created_on: "01 Jul 2026 08:14 AM", updated_on: "02 Jul 2026 07:29 AM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 48, name: "kumar", mobile: "8415426565", email: "docter123@gmail.com", role: "doctor", profile_picture: "/media/doctor/doctor-573210c87265470cad8fdb224f3c4876.png", headquarters: "pune", dob: null, blood_group: "A+", registration_no: "8146894fbfygnyhihn", clinic_name: "Kumar Clinic", clinic_address: "efgeygfbegfnrkhg", company_name: null, qualification: "MD", designation: "general doctor", city: "Sangli", created_by: null, updated_by: "Rokonet Admin", is_active: 1, created_on: "07 Jul 2026 12:25 PM", updated_on: "12 Jul 2026 07:42 AM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 52, name: "Rohit Dada", mobile: "9028768490", email: null, role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: "Rokonet Admin", is_active: 1, created_on: "11 Jul 2026 08:51 PM", updated_on: "12 Jul 2026 07:37 AM", connected_doctors_count: 0, connected_mr_count: 1 },
  { id: 59, name: "Dr Bhapkar", mobile: "9421123789", email: null, role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, is_active: 1, created_on: "21 Jul 2026 08:39 AM", updated_on: "21 Jul 2026 08:39 AM", connected_doctors_count: 0, connected_mr_count: 1 },
  { id: 62, name: "Dr Mohan Kore", mobile: "9898982323", email: null, role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, is_active: 1, created_on: "21 Jul 2026 09:57 AM", updated_on: "21 Jul 2026 09:57 AM", connected_doctors_count: 0, connected_mr_count: 0 },
  { id: 64, name: "Dr Bhave", mobile: "8212123483", email: null, role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, is_active: 1, created_on: "21 Jul 2026 02:59 PM", updated_on: "21 Jul 2026 02:59 PM", connected_doctors_count: 0, connected_mr_count: 2 },
  { id: 66, name: "Dr Kiran", mobile: "9898232323", email: null, role: "doctor", profile_picture: null, headquarters: null, dob: null, blood_group: null, registration_no: null, clinic_name: null, clinic_address: null, company_name: null, qualification: null, designation: null, city: null, created_by: null, updated_by: null, is_active: 1, created_on: "23 Jul 2026 10:30 AM", updated_on: "23 Jul 2026 10:30 AM", connected_doctors_count: 0, connected_mr_count: 2 },
];

export async function fetchDoctorsList(
  adminId: number,
  _accessToken?: string
): Promise<DoctorsListResponse> {
  try {
    const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsList}`);
    url.searchParams.set("admin_id", String(adminId || 25));

    const { response, data } = await authFetchJson<DoctorsListResponse>(
      url.toString(),
      { method: "GET" }
    );

    if (response.ok && data.status === "success" && Array.isArray(data.data)) {
      return data;
    }
  } catch {
    // Fallback
  }

  return {
    status: "success",
    data: MOCK_DOCTORS_FALLBACK,
  };
}

export async function createDoctor(
  payload: CreateDoctorPayload,
  _accessToken?: string
): Promise<CreateDoctorResponse> {
  const { response, data } = await authFetchJson<CreateDoctorResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsCreate}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to create doctor");
  }

  return data;
}

export async function fetchDoctorView(
  adminId: number,
  userId: number,
  _accessToken?: string
): Promise<DoctorViewResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsView}`);
  url.searchParams.set("admin_id", String(adminId));
  url.searchParams.set("user_id", String(userId));

  const { response, data } = await authFetchJson<DoctorViewResponse>(
    url.toString(),
    { method: "GET" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to load doctor details");
  }

  return data;
}

export async function updateDoctor(
  payload: UpdateDoctorPayload,
  _accessToken?: string
): Promise<UpdateDoctorResponse> {
  const { response, data } = await authFetchJson<UpdateDoctorResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsUpdate}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(data.message || "Failed to update doctor");
  }

  return data;
}

export interface DeleteDoctorPayload {
  admin_id: number;
  user_id: number;
}

export interface DeleteDoctorResponse {
  status: string;
  message?: string;
}

export async function deleteDoctor(
  payload: DeleteDoctorPayload,
  _accessToken?: string
): Promise<DeleteDoctorResponse> {
  const url = new URL(`${API_BASE_URL}${apiEndpoints.admin.doctorsDelete}`);
  url.searchParams.set("admin_id", String(payload.admin_id));
  url.searchParams.set("user_id", String(payload.user_id));

  const { response, data } = await authFetchJson<DeleteDoctorResponse>(
    url.toString(),
    { method: "DELETE" }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to delete doctor");
  }

  return data;
}

export interface ToggleDoctorStatusPayload {
  admin_id: number;
  user_id: number;
  is_active: number;
}

export interface ToggleDoctorStatusResponse {
  status: string;
  message?: string;
}

export async function toggleDoctorStatus(
  payload: ToggleDoctorStatusPayload,
  _accessToken?: string
): Promise<ToggleDoctorStatusResponse> {
  const { response, data } = await authFetchJson<ToggleDoctorStatusResponse>(
    `${API_BASE_URL}${apiEndpoints.admin.doctorsToggleStatus}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to update doctor status");
  }

  return data;
}

export function getDoctorImageUrl(profilePicture: string | null): string | null {
  if (!profilePicture) {
    return null;
  }
  if (profilePicture.startsWith("http")) {
    return profilePicture;
  }
  return `${API_BASE_URL}${profilePicture.startsWith("/") ? "" : "/"}${profilePicture}`;
}
