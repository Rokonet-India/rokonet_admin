import { CrudEntityConfig } from "@/components/crud/types";
import { Doctor, MR, News } from "@/data/dummyData";
import { formatDisplayDate } from "@/utils/dateUtils";

export const doctorConfig: CrudEntityConfig<Doctor> = {
  key: "doctor",
  basePath: "/doctor",
  pageTitle: "Doctor",
  entityName: "Doctor",
  getRecordLabel: (item) => item.name,
  columns: [
    { key: "name", label: "Name" },
    { key: "specialization", label: "Specialization" },
    { key: "hospital", label: "Hospital" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "city", label: "City" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Name", type: "text", placeholder: "Dr. John Doe" },
    {
      key: "specialization",
      label: "Specialization",
      type: "text",
      placeholder: "Cardiology",
    },
    {
      key: "hospital",
      label: "Hospital",
      type: "text",
      placeholder: "City Hospital",
    },
    {
      key: "phone",
      label: "Phone",
      type: "tel",
      placeholder: "9876543210",
    },
    {
      key: "email",
      label: "Email",
      type: "email",
      placeholder: "doctor@hospital.com",
    },
    { key: "city", label: "City", type: "text", placeholder: "Mumbai" },
    {
      key: "status",
      label: "Status",
      type: "select",
      placeholder: "Select status",
      options: [
        { value: "Active", label: "Active" },
        { value: "Inactive", label: "Inactive" },
      ],
    },
  ],
};

export const mrConfig: CrudEntityConfig<MR> = {
  key: "mr",
  basePath: "/mr",
  pageTitle: "MR",
  entityName: "MR",
  getRecordLabel: (item) => item.name,
  columns: [
    { key: "name", label: "Name" },
    { key: "employeeId", label: "Employee ID" },
    { key: "company", label: "Company" },
    { key: "territory", label: "Territory" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "assignedDoctors", label: "Assigned Doctors" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Name", type: "text", placeholder: "Enter Name" },
    {
      key: "employeeId",
      label: "Employee ID",
      type: "text",
      placeholder: "MR-1001",
    },
    {
      key: "company",
      label: "Company",
      type: "text",
      placeholder: "MediPharm Ltd",
    },
    {
      key: "territory",
      label: "Territory",
      type: "text",
      placeholder: "Mumbai West",
    },
    {
      key: "phone",
      label: "Phone",
      type: "tel",
      placeholder: "Enter Phone Number",
    },
    {
      key: "email",
      label: "Email",
      type: "email",
      placeholder: "Enter Email",
    },
    {
      key: "assignedDoctors",
      label: "Assigned Doctors",
      type: "number",
      placeholder: "10",
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      placeholder: "Select status",
      options: [
        { value: "Active", label: "Active" },
        { value: "Inactive", label: "Inactive" },
      ],
    },
  ],
};

export const newsConfig: CrudEntityConfig<News> = {
  key: "news",
  basePath: "/news",
  pageTitle: "News",
  entityName: "News",
  getRecordLabel: (item) => item.title,
  columns: [
    { key: "title", label: "Title" },
    { key: "category", label: "Category" },
    { key: "author", label: "Author" },
    {
      key: "publishedDate",
      label: "Published Date",
      render: (value) => formatDisplayDate(String(value ?? "")),
    },
    {
      key: "summary",
      label: "Summary",
      render: (value) => (
        <span className="line-clamp-2 max-w-xs">{String(value)}</span>
      ),
    },
    { key: "status", label: "Status" },
  ],
  fields: [
    {
      key: "title",
      label: "Title",
      type: "text",
      placeholder: "News headline",
      colSpan: 2,
    },
    {
      key: "category",
      label: "Category",
      type: "select",
      placeholder: "Select category",
      options: [
        { value: "Medical Update", label: "Medical Update" },
        { value: "Events", label: "Events" },
        { value: "Product News", label: "Product News" },
        { value: "Announcements", label: "Announcements" },
      ],
    },
    {
      key: "author",
      label: "Author",
      type: "text",
      placeholder: "Editorial Team",
    },
    {
      key: "publishedDate",
      label: "Published Date",
      type: "date",
    },
    {
      key: "summary",
      label: "Summary",
      type: "textarea",
      placeholder: "Short summary of the news article",
      colSpan: 2,
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      placeholder: "Select status",
      options: [
        { value: "Published", label: "Published" },
        { value: "Draft", label: "Draft" },
      ],
    },
  ],
};

export const crudConfigs = {
  doctor: doctorConfig,
  mr: mrConfig,
  news: newsConfig,
} as const;
