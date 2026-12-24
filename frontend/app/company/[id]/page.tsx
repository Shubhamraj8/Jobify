"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { RoleRow } from "@/components/Roles";
import JobForm from "@/components/JobForm";
import { Avatar, Dialog, Loading, Notice, useAction } from "@/components/ui";
import { api, JOB, useFetch } from "@/lib/api";
import { Company } from "@/lib/types";

export default function CompanyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { data: company, error, reload } = useFetch<Company>(`${JOB}/company/${id}`);
  const [posting, setPosting] = useState(false);
  const { busy, run } = useAction();

  if (error) return <Notice>{error}</Notice>;
  if (!company) return <Loading />;
  const isOwner = user?.user_id === company.recruiter_id;
  const jobs = company.jobs?.filter((job) => isOwner || job.is_active) ?? [];

  const remove = () => {
    if (!confirm(`Delete ${company.name}? Its jobs and all their applications will be deleted too.`)) return;
    run(async () => {
      const { message } = await api(`${JOB}/company/${id}`, "DELETE");
      toast.success(message);
      router.push("/account");
    });
  };

  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar src={company.logo} name={company.name} className="size-24 rounded-2xl text-3xl" />
        <div className="min-w-0 flex-1">
          <h1>{company.name}</h1>
          {/^https?:\/\//i.test(company.website) && (
            <a href={company.website} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-block break-all">{company.website}</a>
          )}
          <p className="mt-4 max-w-prose text-lg break-words whitespace-pre-wrap">{company.description}</p>
        </div>
        {isOwner && <button className="btn text-bad" onClick={remove} disabled={busy}>Delete company</button>}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-3xl">Jobs</h2>
          {isOwner && <button className="btn btn-primary" onClick={() => setPosting(true)}>Post a job</button>}
        </div>
        {jobs.length === 0 && <Notice>{isOwner ? "No jobs yet. Post one to start getting applications." : "No open jobs right now."}</Notice>}
        {jobs.length > 0 && <div className="group-box [&>article:first-child]:border-t-0">
          {jobs.map((job) => (
            <RoleRow key={job.job_id} job={job}>
              <Link href={`/jobs/${job.job_id}`} className="btn">{isOwner ? "Manage" : "View role"}</Link>
            </RoleRow>
          ))}
        </div>}
      </section>

      <Dialog title="Post a job" open={posting} onClose={() => setPosting(false)}>
        <JobForm companyId={company.company_id} onDone={() => { setPosting(false); reload(); }} />
      </Dialog>
    </div>
  );
}
