"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Applications from "@/components/Applications";
import ApplyButton from "@/components/ApplyButton";
import { useAuth } from "@/components/AuthProvider";
import JobForm from "@/components/JobForm";
import { Avatar, Dialog, Facts, Loading, Notice } from "@/components/ui";
import { JOB, useFetch } from "@/lib/api";
import { formatDate, formatSalary, Job } from "@/lib/types";

export default function JobPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: job, error, reload } = useFetch<Job>(`${JOB}/${id}`);
  const [editing, setEditing] = useState(false);

  if (error) return <Notice>{error}</Notice>;
  if (!job) return <Loading />;
  const isOwner = user?.user_id === job.posted_by_recruiter_id;

  return (
    <div>
      <Link href={`/company/${job.company_id}`} className="inline-flex items-center gap-3 text-lg font-semibold hover:underline hover:underline-offset-4">
        <Avatar src={job.company_logo} name={job.company_name ?? job.title} />
        {job.company_name}
      </Link>
      <h1 className="mt-6 max-w-4xl sm:text-6xl">{job.title}</h1>

      <div className="mt-10 grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1fr_22rem]">
        <section className="lg:order-none max-lg:order-last">
          <h2>About this job</h2>
          <p className="mt-4 max-w-prose text-lg leading-relaxed break-words whitespace-pre-wrap">{job.description}</p>
        </section>
        <aside className="group-box p-5">
          <p className="text-2xl font-medium tracking-[-0.02em]">{formatSalary(job.salary)}</p>
          <div className="mt-4 mb-6 grid">
            {isOwner ? <button className="btn" onClick={() => setEditing(true)}>Edit job</button> : job.is_active && <ApplyButton jobId={job.job_id} />}
            {!job.is_active && <p className="mt-3 font-semibold text-muted">Not accepting applications</p>}
          </div>
          <Facts facts={[
            ["Location", job.location || "Not specified"],
            ["Work location", job.work_location],
            ["Job type", job.job_type],
            ["Role", job.role],
            ["Openings", job.openings],
            ["Posted", formatDate(job.created_at)],
          ]} />
        </aside>
      </div>

      {isOwner && <div className="mt-16"><Applications jobId={job.job_id} /></div>}
      <Dialog title="Edit job" open={editing} onClose={() => setEditing(false)}>
        <JobForm companyId={job.company_id} job={job} onDone={() => { setEditing(false); reload(); }} />
      </Dialog>
    </div>
  );
}
