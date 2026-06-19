export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  city: string;
  status: "Active" | "Inactive";
}

export interface MR {
  id: number;
  name: string;
  employeeId: string;
  company: string;
  territory: string;
  phone: string;
  email: string;
  assignedDoctors: number;
  status: "Active" | "Inactive";
}

export interface News {
  id: number;
  title: string;
  category: string;
  author: string;
  publishedDate: string;
  summary: string;
  status: "Published" | "Draft";
}

export const initialDoctors: Doctor[] = [
  {
    id: 1,
    name: "Dr. Ananya Sharma",
    specialization: "Cardiology",
    hospital: "Apollo Hospital",
    phone: "+91 98765 43210",
    email: "ananya.sharma@hospital.com",
    city: "Mumbai",
    status: "Active",
  },
  {
    id: 2,
    name: "Dr. Rahul Mehta",
    specialization: "Neurology",
    hospital: "Fortis Healthcare",
    phone: "+91 91234 56789",
    email: "rahul.mehta@hospital.com",
    city: "Delhi",
    status: "Active",
  },
  {
    id: 3,
    name: "Dr. Priya Nair",
    specialization: "Pediatrics",
    hospital: "Manipal Hospital",
    phone: "+91 99887 76655",
    email: "priya.nair@hospital.com",
    city: "Bangalore",
    status: "Inactive",
  },
];

export const initialMRs: MR[] = [
  {
    id: 1,
    name: "Vikram Singh",
    employeeId: "MR-1001",
    company: "MediPharm Ltd",
    territory: "Mumbai West",
    phone: "+91 98111 22334",
    email: "vikram.singh@medipharm.com",
    assignedDoctors: 12,
    status: "Active",
  },
  {
    id: 2,
    name: "Sneha Patel",
    employeeId: "MR-1002",
    company: "HealthCore Pharma",
    territory: "Ahmedabad Central",
    phone: "+91 98222 33445",
    email: "sneha.patel@healthcore.com",
    assignedDoctors: 9,
    status: "Active",
  },
  {
    id: 3,
    name: "Arjun Desai",
    employeeId: "MR-1003",
    company: "BioLife Solutions",
    territory: "Pune North",
    phone: "+91 98333 44556",
    email: "arjun.desai@biolife.com",
    assignedDoctors: 7,
    status: "Inactive",
  },
];

export const initialNews: News[] = [
  {
    id: 1,
    title: "New Cardiology Guidelines Released",
    category: "Medical Update",
    author: "Editorial Team",
    publishedDate: "2026-06-01",
    summary: "Updated treatment protocols for hypertension and heart failure.",
    status: "Published",
  },
  {
    id: 2,
    title: "MR Training Workshop Announced",
    category: "Events",
    author: "HR Department",
    publishedDate: "2026-06-08",
    summary: "Mandatory product knowledge session for all field representatives.",
    status: "Published",
  },
  {
    id: 3,
    title: "Q2 Product Launch Preview",
    category: "Product News",
    author: "Marketing Team",
    publishedDate: "2026-06-12",
    summary: "Early look at upcoming pharmaceutical product rollouts.",
    status: "Draft",
  },
];
