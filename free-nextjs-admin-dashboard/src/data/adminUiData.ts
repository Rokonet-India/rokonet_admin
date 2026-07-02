export interface AdminUser {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  city: string | null;
  designation: string | null;
  is_active: number;
  created_by: string | null;
  updated_by: string | null;
  created_on: string | null;
  updated_on: string | null;
}

export const initialAdmins: AdminUser[] = [
  {
    id: 1,
    name: "Viraj Kadam",
    mobile: "9876543210",
    email: "viraj@rokonet.com",
    role: "Super Admin",
    city: "Pune",
    designation: "Administrator",
    is_active: 1,
    created_by: "System",
    updated_by: "Viraj Kadam",
    created_on: "01-Jan-2026",
    updated_on: "15-Jun-2026",
  },
  {
    id: 2,
    name: "Priya Deshmukh",
    mobile: "9123456780",
    email: "priya@rokonet.com",
    role: "Admin",
    city: "Mumbai",
    designation: "Operations Admin",
    is_active: 1,
    created_by: "Viraj Kadam",
    updated_by: "Viraj Kadam",
    created_on: "10-Feb-2026",
    updated_on: "20-May-2026",
  },
  {
    id: 3,
    name: "Rahul Patil",
    mobile: "9988776655",
    email: "rahul@rokonet.com",
    role: "Admin",
    city: "Nagpur",
    designation: "Support Admin",
    is_active: 0,
    created_by: "Viraj Kadam",
    updated_by: "Priya Deshmukh",
    created_on: "05-Mar-2026",
    updated_on: "01-Jun-2026",
  },
];

export function getAdminById(id: number) {
  return initialAdmins.find((admin) => admin.id === id) ?? null;
}
