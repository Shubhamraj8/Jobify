"use client";

import { FormEvent, useState } from "react";
import { api, UTILS } from "@/lib/api";
import { useAction } from "./ui";

interface Guide {
  summary?: string;
  jobOptions?: { title: string; responsibilities: string; why: string }[];
  skillsToLearn?: { category: string; skills?: { title: string; why: string; how: string }[] }[];
  learningApproach?: { title: string; points?: string[] };
}

export default function CareerGuide() {
  const [skills, setSkills] = useState<string[]>([]);
  const [guide, setGuide] = useState<Guide>();
  const { busy, run } = useAction();

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const skill = String(new FormData(form).get("skill")).trim();
    if (skill && !skills.includes(skill) && skills.length < 50) setSkills([...skills, skill]);
    form.reset();
  };
  const generate = () => run(async () => setGuide(await api<Guide>(`${UTILS}/career`, "POST", { skills })));

  return (
    <section
      id="career-guide"
      className="flex scroll-mt-24 flex-col overflow-hidden rounded-3xl bg-subtle px-6 pt-6 sm:px-8 sm:pt-8"
    >
      <h3 className="text-2xl font-medium tracking-[-0.02em]">Career guide</h3>
      <p className="mt-2 mb-8 max-w-md text-muted">List what you can do. You get roles that fit and what to learn next.</p>
      <div className="min-h-52 rounded-t-2xl border border-b-0 border-line bg-page p-5 sm:p-6">
        <form onSubmit={add} className="flex gap-2">
          <input name="skill" aria-label="Skill" placeholder="React, accounting, Tally…" maxLength={100} className="field" />
          <button className="btn">Add</button>
        </form>
        {skills.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((s) => (
              <li key={s}>
                <button
                  className="chip break-all"
                  onClick={() => setSkills(skills.filter((x) => x !== s))}
                  aria-label={`Remove ${s}`}
                >
                  {s} <span aria-hidden>×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button className="btn btn-primary mt-4" onClick={generate} disabled={busy || !skills.length}>
          {busy ? "Writing your guide…" : "Get my career guide"}
        </button>

        <div aria-live="polite">
          {guide && (
            <div className="mt-6 space-y-6 border-t border-line pt-6">
              <p className="max-w-prose">{guide.summary}</p>
              <div>
                <h4 className="text-lg font-semibold">Roles that fit</h4>
                <ul className="mt-2 space-y-4">
                  {guide.jobOptions?.map((j) => (
                    <li key={j.title}>
                      <p className="font-semibold">{j.title}</p>
                      <p>{j.responsibilities}</p>
                      <p className="text-muted">{j.why}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold">What to learn next</h4>
                {guide.skillsToLearn?.map((c) => (
                  <details key={c.category} className="border-b border-line py-3">
                    <summary className="cursor-pointer font-semibold">{c.category}</summary>
                    <ul className="mt-2 space-y-3">
                      {c.skills?.map((s) => (
                        <li key={s.title}>
                          <p className="font-medium">{s.title}</p>
                          <p>{s.why}</p>
                          <p className="text-muted">{s.how}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
              <div>
                <h4 className="text-lg font-semibold">{guide.learningApproach?.title}</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {guide.learningApproach?.points?.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
