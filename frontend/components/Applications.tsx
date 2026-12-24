"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, JOB, useFetch } from "@/lib/api";
import { Application, formatDate, STATUSES } from "@/lib/types";
import { Loading, Notice, Status, useAction } from "./ui";

const columns = "lg:grid lg:grid-cols-[minmax(0,1fr)_7rem_7rem_27rem] lg:items-center lg:gap-6";

function Row({ application, reload }: { application: Application; reload: () => void }) {
  const [status, setStatus] = useState(application.status);
  const { busy, run } = useAction();

  const update = () =>
    run(async () => {
      const { message } = await api(`${JOB}/application/update/${application.application_id}`, "PUT", { status });
      toast.success(message);
      reload();
    });

  return (
    <li className={`flex flex-col gap-3 border-t border-line p-4 sm:px-5 ${columns}`}>
      <div className="min-w-0">
        <Link href={`/account/${application.applicant_id}`} className="font-semibold break-all hover:underline hover:underline-offset-4">{application.applicant_email}</Link>
        {application.subscribed && <span className="ml-2 font-semibold whitespace-nowrap text-accent">Priority</span>}
      </div>
      <p className="text-muted"><span className="lg:hidden">Applied </span>{formatDate(application.applied_at)}</p>
      <Status>{application.status}</Status>
      <div className="flex flex-wrap gap-2 lg:justify-end">
        <Link href={`/account/${application.applicant_id}`} className="btn">View profile</Link>
        <a href={application.resume} target="_blank" rel="noopener noreferrer" className="btn">Resume</a>
        <select aria-label={`Status for ${application.applicant_email}`} value={status} onChange={(e) => setStatus(e.target.value)} className="field w-auto">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary" onClick={update} disabled={busy || status === application.status}>
          {busy ? "Saving…" : "Update"}
        </button>
      </div>
    </li>
  );
}

export default function Applications({ jobId }: { jobId: number }) {
  const { data, error, reload } = useFetch<Application[]>(`${JOB}/application/${jobId}`);
  const [filter, setFilter] = useState("All");
  const matching = (status: string) => data?.filter((a) => status === "All" || a.status === status) ?? [];
  const shown = matching(filter);

  return (
    <section>
      <h2 className="text-3xl">Applicants</h2>
      {error ? <div className="mt-5"><Notice>{error}</Notice></div> : !data ? <Loading /> : (
        <>
          <div role="group" aria-label="Filter by status" className="mt-5 mb-4 flex flex-wrap gap-2">
            {["All", ...STATUSES].map((s) => (
              <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
                className="chip aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-page">
                {s} <span className="tabular-nums opacity-70">{matching(s).length}</span>
              </button>
            ))}
          </div>
          {shown.length === 0 ? <Notice>{filter === "All" ? "No one has applied yet." : `No one is marked ${filter.toLowerCase()}.`}</Notice> : (
            <div className="group-box">
              <div aria-hidden className={`hidden bg-subtle px-5 py-3 text-[0.9375rem] text-muted ${columns}`}>
                <span>Applicant</span><span>Applied</span><span>Status</span>
              </div>
              <ul>{shown.map((a) => <Row key={a.application_id} application={a} reload={reload} />)}</ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
