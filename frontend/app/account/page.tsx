"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import Companies from "@/components/Companies";
import { Avatar, Dialog, Field, Form, Loading, Notice, Section, Status, useAction } from "@/components/ui";
import { api, USER } from "@/lib/api";
import { formatDate, formatSalary, isSubscribed } from "@/lib/types";

const Upload = ({ label, path, accept }: { label: string; path: string; accept: string }) => {
  const { refresh } = useAuth();
  const { busy, run } = useAction();

  const upload = (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.set("file", file);
    run(async () => {
      const { message } = await api(`${USER}/update/${path}`, "PUT", body);
      await refresh();
      toast.success(message);
    });
    input.value = "";
  };

  return (
    <label className="btn relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-accent">
      {busy ? "Uploading…" : label}
      <input type="file" accept={accept} disabled={busy} className="sr-only" onChange={(e) => upload(e.currentTarget)} />
    </label>
  );
};

export default function AccountPage() {
  const { user, loading, applications, refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const { busy, run } = useAction();

  if (loading) return <Loading />;
  if (!user) return <Notice><Link href="/login" className="link">Sign in</Link> to see your account.</Notice>;

  const save = async (data: FormData) => {
    const { message } = await api(`${USER}/update/profile`, "PUT", Object.fromEntries(data));
    await refresh();
    toast.success(message);
    setEditing(false);
  };

  const changeSkill = (method: "POST" | "DELETE", skillName: string) =>
    run(async () => {
      const { message } = await api(`${USER}/update/skills`, method, { skillName });
      await refresh();
      toast.success(message);
    });

  const addSkill = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const skill = String(new FormData(e.currentTarget).get("skill")).trim();
    if (skill) changeSkill("POST", skill);
    e.currentTarget.reset();
  };

  return (
    <div>
      <section className="flex flex-col gap-6 pb-12 sm:flex-row sm:items-start">
        <Avatar src={user.profile_pic} name={user.name} className="size-28 rounded-full text-4xl" />
        <div className="min-w-0 flex-1">
          <h1>{user.name}</h1>
          <p className="mt-2 text-lg break-all text-muted">{user.email}, {user.phone_number}</p>
          {user.bio && <p className="mt-2 max-w-prose text-lg break-words">{user.bio}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn" onClick={() => setEditing(true)}>Edit profile</button>
            <Upload label="Change photo" path="pic" accept="image/*" />
          </div>
        </div>
      </section>

      {user.role === "recruiter" ? <Companies /> : (
        <>
          <Section title="Your applications" hint="We email you when a status changes.">
            {applications?.length === 0 && <Notice>You haven&apos;t applied to anything yet. <Link href="/jobs" className="link">Browse jobs</Link></Notice>}
            {!!applications?.length && (
              <ul className="group-box divide-y divide-line">
                {applications.map((a) => (
                  <li key={a.application_id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                    <div className="min-w-0">
                      <Link href={`/jobs/${a.job_id}`} className="text-lg font-semibold break-words hover:underline hover:underline-offset-4">{a.job_title}</Link>
                      <p className="text-muted">{formatSalary(a.job_salary)}, applied {formatDate(a.applied_at)}</p>
                    </div>
                    <Status>{a.status}</Status>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Priority plan" hint="Recruiters see your applications first.">
            {isSubscribed(user) ? (
              <p className="text-lg"><span className="font-semibold text-accent">Active</span> until {formatDate(user.subscription!)}</p>
            ) : (
              <Link href="/subscribe" className="btn">See the plan</Link>
            )}
          </Section>

          <Section title="Resume" hint="Sent with every application.">
            <div className="flex flex-wrap gap-2">
              {user.resume && <a href={user.resume} target="_blank" rel="noopener noreferrer" className="btn">View resume</a>}
              <Upload label={user.resume ? "Replace resume" : "Upload resume"} path="resume" accept="application/pdf" />
            </div>
          </Section>

          <Section title="Skills" hint="Recruiters see these on your profile.">
            <form onSubmit={addSkill} className="flex max-w-md gap-2">
              <input name="skill" aria-label="Skill" maxLength={100} placeholder="Add a skill" className="field" />
              <button className="btn" disabled={busy}>Add</button>
            </form>
            <ul className="mt-3 flex flex-wrap gap-2">
              {user.skills.map((s) => (
                <li key={s}>
                  <button className="chip break-all" disabled={busy} onClick={() => changeSkill("DELETE", s)} aria-label={`Remove ${s}`}>
                    {s} <span aria-hidden>×</span>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        </>
      )}

      <Dialog title="Edit profile" open={editing} onClose={() => setEditing(false)}>
        <Form onSubmit={save} submit="Save changes">
          <Field label="Full name"><input name="name" required maxLength={255} defaultValue={user.name} className="field" /></Field>
          <Field label="Phone number"><input name="phone_number" type="tel" required maxLength={20} defaultValue={user.phone_number} className="field" /></Field>
          <Field label="Bio"><textarea name="bio" rows={3} defaultValue={user.bio ?? ""} className="field" /></Field>
        </Form>
      </Dialog>
    </div>
  );
}
