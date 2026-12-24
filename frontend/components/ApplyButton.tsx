"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, USER } from "@/lib/api";
import { useAuth } from "./AuthProvider";
import { useAction } from "./ui";

export default function ApplyButton({ jobId }: { jobId: number }) {
  const { user, loading, applications, reloadApplications } = useAuth();
  const { busy, run } = useAction();

  if (loading || user?.role === "recruiter") return null;
  if (!user) return <Link href="/login" className="btn btn-primary">Sign in to apply</Link>;
  if (applications?.some((a) => a.job_id === jobId)) {
    return (
      <span className="inline-flex min-h-11 items-center gap-2 px-3 font-semibold text-accent">
        <CircleCheck aria-hidden className="size-5" />Applied
      </span>
    );
  }

  const apply = () =>
    run(async () => {
      const { message } = await api(`${USER}/apply/job`, "POST", { job_id: jobId });
      toast.success(message);
      reloadApplications();
    });

  return <button className="btn btn-primary" onClick={apply} disabled={busy}>{busy ? "Applying…" : "Apply"}</button>;
}
