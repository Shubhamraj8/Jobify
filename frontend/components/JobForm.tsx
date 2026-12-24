"use client";

import toast from "react-hot-toast";
import { api, JOB } from "@/lib/api";
import { Job, JOB_TYPES, WORK_LOCATIONS } from "@/lib/types";
import { Field, Form } from "./ui";

const Options = ({ values }: { values: string[] }) => values.map((v) => <option key={v}>{v}</option>);

export default function JobForm({ companyId, job, onDone }: { companyId: number; job?: Job; onDone: () => void }) {
  const save = async (data: FormData) => {
    const values = Object.fromEntries(data) as Record<string, string>;
    const body = {
      ...values,
      salary: values.salary === "" ? null : Number(values.salary),
      openings: Number(values.openings),
      location: values.location || null,
      ...(job ? { is_active: values.is_active === "on" } : { company_id: companyId }),
    };
    const { message } = await api(job ? `${JOB}/${job.job_id}` : `${JOB}/new`, job ? "PUT" : "POST", body);
    toast.success(message);
    onDone();
  };

  return (
    <Form onSubmit={save} submit={job ? "Save changes" : "Post job"}>
      <Field label="Job title"><input name="title" required maxLength={255} defaultValue={job?.title} className="field" /></Field>
      <Field label="Description"><textarea name="description" required rows={5} defaultValue={job?.description} className="field" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role or department"><input name="role" required maxLength={255} defaultValue={job?.role} className="field" /></Field>
        <Field label="Location (optional)"><input name="location" maxLength={255} defaultValue={job?.location ?? ""} className="field" /></Field>
        <Field label="Salary per year in ₹ (optional)"><input name="salary" type="number" min={0} max={99999999} step="any" defaultValue={job?.salary ? Number(job.salary) : ""} className="field" /></Field>
        <Field label="Openings"><input name="openings" type="number" min={1} max={100000} required defaultValue={job?.openings ?? 1} className="field" /></Field>
        <Field label="Job type"><select name="job_type" defaultValue={job?.job_type} className="field"><Options values={JOB_TYPES} /></select></Field>
        <Field label="Work location"><select name="work_location" defaultValue={job?.work_location} className="field"><Options values={WORK_LOCATIONS} /></select></Field>
      </div>
      {job && (
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="is_active" defaultChecked={job.is_active} className="size-4 accent-(--accent)" />
          Accepting applications
        </label>
      )}
    </Form>
  );
}
