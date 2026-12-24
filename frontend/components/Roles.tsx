import Link from "next/link";
import { formatSalary, Job } from "@/lib/types";
import { Avatar } from "./ui";

export function RoleRow({ job, children }: { job: Job; children?: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-5">
      <div className="min-w-0 flex-1">
        <h3 className="break-words"><Link href={`/jobs/${job.job_id}`} className="hover:underline hover:underline-offset-4">{job.title}</Link></h3>
        <p className="text-[0.9375rem] text-muted">{[job.location, job.work_location, job.job_type].filter(Boolean).join(", ")}</p>
      </div>
      <p className="text-[0.9375rem] font-semibold sm:text-right">{formatSalary(job.salary)}</p>
      <div className="flex flex-wrap items-center gap-2">
        {!job.is_active && <span className="px-2 font-semibold text-muted">Closed</span>}
        {children}
      </div>
    </article>
  );
}

// one box per company with its open roles inside, a preview shows 3 companies with 2 roles each
export default function RolesByCompany({ jobs, preview, action }: { jobs: Job[]; preview?: boolean; action?: (job: Job) => React.ReactNode }) {
  const companies = [...new Set(jobs.map((job) => job.company_id))].map((id) => jobs.filter((job) => job.company_id === id));

  return (
    <div className="space-y-4">
      {(preview ? companies.slice(0, 3) : companies).map(([first, ...rest]) => (
        <section key={first.company_id} className="group-box">
          <div className="flex items-center gap-4 p-4 sm:p-5">
            <Avatar src={first.company_logo} name={first.company_name ?? "?"} className="size-13 rounded-xl text-lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl"><Link href={`/company/${first.company_id}`} className="hover:underline hover:underline-offset-4">{first.company_name}</Link></h2>
              <p className="line-clamp-1 text-muted">{first.company_description}</p>
            </div>
            <p className="hidden items-center gap-2 text-[0.9375rem] font-semibold whitespace-nowrap text-accent sm:flex">
              <span aria-hidden className="size-2 rounded-full bg-current" />
              {rest.length + 1} open {rest.length ? "roles" : "role"}
            </p>
          </div>
          <div className="bg-subtle">
            {[first, ...(preview ? rest.slice(0, 1) : rest)].map((job) => (
              <RoleRow key={job.job_id} job={job}>
                <Link href={`/jobs/${job.job_id}`} className="btn">View role</Link>
                {action?.(job)}
              </RoleRow>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
