"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import ApplyButton from "@/components/ApplyButton";
import RolesByCompany from "@/components/Roles";
import SearchBar from "@/components/SearchBar";
import { Loading, Notice } from "@/components/ui";
import { JOB, useFetch } from "@/lib/api";
import { Job, JOB_TYPES, WORK_LOCATIONS } from "@/lib/types";

function Jobs() {
  const params = useSearchParams();
  const title = params.get("title") ?? "";
  const location = params.get("location") ?? "";
  const { data, error } = useFetch<Job[]>(`${JOB}/all?${new URLSearchParams({ title, location })}`);

  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (option: string) => setPicked(picked.includes(option) ? picked.filter((p) => p !== option) : [...picked, option]);
  // nothing picked in a group means that group doesn't filter
  const allows = (options: string[], value: string) => picked.includes(value) || !options.some((o) => picked.includes(o));
  const jobs = data?.filter((job) => allows(JOB_TYPES, job.job_type) && allows(WORK_LOCATIONS, job.work_location));

  return (
    <div>
      <h1 className="mb-8">Open roles</h1>
      <div className="group-box"><SearchBar key={params.toString()} title={title} location={location} /></div>

      <div role="group" aria-label="Filters" className="mt-4 flex flex-wrap gap-2">
        {[...JOB_TYPES, ...WORK_LOCATIONS].map((option) => (
          <button key={option} onClick={() => toggle(option)} aria-pressed={picked.includes(option)}
            className="chip aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-page">
            {picked.includes(option) && <Check aria-hidden className="size-4" />}{option}
          </button>
        ))}
      </div>

      <div className="mt-10">
        {error ? <Notice>{error}</Notice> : !jobs ? <Loading /> : (
          <>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">{jobs.length} {jobs.length === 1 ? "job" : "jobs"}</h2>
              {(title || location || picked.length > 0) && <Link href="/jobs" onClick={() => setPicked([])} className="link">Clear search</Link>}
            </div>
            {jobs.length === 0 && <Notice>No roles match. Try a broader title, another city, or fewer filters.</Notice>}
            <RolesByCompany jobs={jobs} action={(job) => <ApplyButton jobId={job.job_id} />} />
          </>
        )}
      </div>
    </div>
  );
}

export default function JobsPage() {
  return <Suspense fallback={<Loading />}><Jobs /></Suspense>;
}
