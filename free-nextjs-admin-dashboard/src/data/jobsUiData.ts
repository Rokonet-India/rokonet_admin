export interface Job {
  id: number;
  title: string;
  company: string;
  location: string | null;
  posted_by: string | null;
  job_type: string | null;
  description: string | null;
  is_active: number;
  view_count?: number | null;
  share_count?: number | null;
  created_by: string | null;
  updated_by: string | null;
  created_on: string | null;
  updated_on: string | null;
}

export const initialJobs: Job[] = [
  {
    id: 1,
    title: "Medical Representative",
    company: "MediPharm Ltd",
    location: "Pune",
    posted_by: "Dr. Max",
    job_type: "Full Time",
    description:
      "Looking for an experienced medical representative to cover Pune region.",
    is_active: 1,
    view_count: 124,
    share_count: 18,
    created_by: "Viraj Kadam",
    updated_by: "Viraj Kadam",
    created_on: "12-Apr-2026",
    updated_on: "10-Jun-2026",
  },
  {
    id: 2,
    title: "Cardiology Consultant",
    company: "Apollo Hospital",
    location: "Mumbai",
    posted_by: "HR Team",
    job_type: "Full Time",
    description: "Consultant cardiologist required for multi-specialty hospital.",
    is_active: 1,
    view_count: 89,
    share_count: 11,
    created_by: "Priya Deshmukh",
    updated_by: "Priya Deshmukh",
    created_on: "20-Apr-2026",
    updated_on: "05-Jun-2026",
  },
  {
    id: 3,
    title: "Lab Technician",
    company: "City Diagnostics",
    location: "Nagpur",
    posted_by: "Admin",
    job_type: "Part Time",
    description: "Part-time lab technician for evening shift.",
    is_active: 0,
    view_count: 42,
    share_count: 6,
    created_by: "Rahul Patil",
    updated_by: "Viraj Kadam",
    created_on: "08-May-2026",
    updated_on: "28-May-2026",
  },
];

export function getJobById(id: number) {
  return initialJobs.find((job) => job.id === id) ?? null;
}
