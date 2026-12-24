"use client";

import Link from "next/link";
import { JOB, useFetch } from "@/lib/api";
import { Job } from "@/lib/types";
import RolesByCompany from "./Roles";
import SearchBar from "./SearchBar";
import { Loading } from "./ui";

export default function HeroBoard() {
  const { data: jobs, error } = useFetch<Job[]>(`${JOB}/all`);

  return (
    <div className="group-box shadow-[0_24px_60px_-32px_rgba(0,0,0,0.35)]">
      <SearchBar />
      <div className="border-t border-line p-4 sm:p-5">
        {error ? <p className="py-10 text-center text-muted">{error}</p> : !jobs ? <Loading /> : jobs.length === 0 ? (
          <p className="py-10 text-center text-muted">No open roles yet. New jobs show up here as soon as they are posted.</p>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Latest roles</h2>
              <Link href="/jobs" className="link">See all jobs</Link>
            </div>
            <RolesByCompany jobs={jobs} preview />
          </>
        )}
      </div>
    </div>
  );
}
