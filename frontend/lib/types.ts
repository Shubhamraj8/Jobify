export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const WORK_LOCATIONS = ["On-site", "Remote", "Hybrid"];
export const STATUSES = ["Submitted", "Rejected", "Hired"];

export interface User {
  user_id: number;
  name: string;
  email: string;
  phone_number: string;
  role: "jobseeker" | "recruiter";
  bio: string | null;
  resume: string | null;
  profile_pic: string | null;
  subscription: string | null;
  skills: string[];
}

export interface Job {
  job_id: number;
  title: string;
  description: string;
  salary: string | null;
  location: string | null;
  job_type: string;
  work_location: string;
  openings: number;
  role: string;
  company_id: number;
  posted_by_recruiter_id: number;
  created_at: string;
  is_active: boolean;
  company_name?: string;
  company_logo?: string;
  company_description?: string;
}

export interface Company {
  company_id: number;
  name: string;
  description: string;
  website: string;
  logo: string;
  recruiter_id: number;
  jobs?: Job[];
}

export interface Application {
  application_id: number;
  job_id: number;
  applicant_id: number;
  applicant_email: string;
  status: string;
  resume: string;
  applied_at: string;
  subscribed: boolean;
  job_title?: string;
  job_salary?: string | null;
  job_location?: string | null;
}

export const isSubscribed = (user: User) => !!user.subscription && new Date(user.subscription) > new Date();

export const formatSalary = (salary?: string | null) =>
  salary == null
    ? "Salary not disclosed"
    : `₹${Number(salary).toLocaleString("en-IN", { maximumFractionDigits: 0 })} a year`;

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
