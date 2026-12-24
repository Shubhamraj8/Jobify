"use client";

import { useState } from "react";
import { api, UTILS } from "@/lib/api";
import { Field, Form } from "./ui";

interface Report {
  atsScore?: number;
  scoreBreakdown?: Record<string, { score: number; feedback: string }>;
  suggestions?: { category: string; issue: string; recommendation: string; priority: string }[];
  strengths?: string[];
  summary?: string;
}

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Couldn't read that file. Choose it again."));
    reader.readAsDataURL(file);
  });

export default function ResumeCheck() {
  const [report, setReport] = useState<Report>();

  const analyse = async (data: FormData) => {
    const file = data.get("resume") as File;
    if (file.size > 5 * 1024 * 1024) throw new Error("Resume must be smaller than 5MB");
    setReport(await api<Report>(`${UTILS}/resume-analyser`, "POST", { pdfBase64: await toDataUrl(file) }));
  };

  return (
    <section
      id="resume-check"
      className="flex scroll-mt-24 flex-col overflow-hidden rounded-3xl bg-subtle px-6 pt-6 sm:px-8 sm:pt-8"
    >
      <h3 className="text-2xl font-medium tracking-[-0.02em]">Resume check</h3>
      <p className="mt-2 mb-8 max-w-md text-muted">See how well hiring software can read your resume, and what to fix first.</p>
      <div className="min-h-52 rounded-t-2xl border border-b-0 border-line bg-page p-5 sm:p-6">
        <Form onSubmit={analyse} submit="Check my resume">
          <Field label="Resume (PDF, up to 5MB)">
            <input type="file" name="resume" accept="application/pdf" required className="field" />
          </Field>
        </Form>

        <div aria-live="polite">
          {report && (
            <div className="mt-6 space-y-6 border-t border-line pt-6">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <svg
                  viewBox="0 0 36 36"
                  role="img"
                  aria-label={`Score ${report.atsScore} out of 100`}
                  className="size-24 shrink-0"
                >
                  <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3" className="stroke-line" />
                  <circle
                    cx="18"
                    cy="18"
                    r="16"
                    fill="none"
                    strokeWidth="3"
                    pathLength={100}
                    strokeDasharray={`${report.atsScore} 100`}
                    transform="rotate(-90 18 18)"
                    className="stroke-accent"
                  />
                  <text x="18" y="18" dy="0.35em" textAnchor="middle" className="fill-ink text-[10px] font-bold">
                    {report.atsScore}
                  </text>
                </svg>
                <p>{report.summary}</p>
              </div>
              <dl className="space-y-4">
                {Object.entries(report.scoreBreakdown ?? {}).map(([name, part]) => (
                  <div key={name}>
                    <dt className="mb-1 flex justify-between font-semibold capitalize">
                      {name}
                      <span className="tabular-nums">{part.score}</span>
                    </dt>
                    <dd>
                      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-subtle">
                        <div className="h-full max-w-full rounded-full bg-ink" style={{ width: `${part.score}%` }} />
                      </div>
                      <p className="mt-1 text-[0.9375rem] text-muted">{part.feedback}</p>
                    </dd>
                  </div>
                ))}
              </dl>
              <div>
                <h4 className="text-lg font-semibold">What to fix</h4>
                <ul className="mt-2 space-y-4">
                  {report.suggestions?.map((s) => (
                    <li key={s.issue}>
                      <p className="font-semibold">
                        {s.issue} <span className="font-normal text-muted">({s.priority} priority)</span>
                      </p>
                      <p className="text-muted">{s.recommendation}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold">What works</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {report.strengths?.map((s) => (
                    <li key={s}>{s}</li>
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
