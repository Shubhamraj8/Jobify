"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, JOB, useFetch } from "@/lib/api";
import { Company } from "@/lib/types";
import { Avatar, Dialog, Field, Form, Loading, Notice, Section } from "./ui";

export default function Companies() {
  const { data: companies, error, reload } = useFetch<Company[]>(`${JOB}/company/all`);
  const [adding, setAdding] = useState(false);

  const create = async (data: FormData) => {
    const { message } = await api(`${JOB}/company/new`, "POST", data);
    toast.success(message);
    setAdding(false);
    reload();
  };

  return (
    <Section title="Your companies" hint="You can add up to 3.">
      {companies && companies.length < 3 && (
        <button className="btn btn-primary mb-4" onClick={() => setAdding(true)}>
          Add company
        </button>
      )}
      {error ? (
        <Notice>{error}</Notice>
      ) : !companies ? (
        <Loading />
      ) : companies.length === 0 ? (
        <Notice>Add your company to start posting jobs.</Notice>
      ) : (
        <ul className="group-box divide-y divide-line">
          {companies.map((c) => (
            <li key={c.company_id}>
              <Link href={`/company/${c.company_id}`} className="flex items-center gap-4 p-4 hover:bg-subtle sm:p-5">
                <Avatar src={c.logo} name={c.name} />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold break-words">{c.name}</span>
                  <span className="line-clamp-1 text-muted">{c.description}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Dialog title="Add company" open={adding} onClose={() => setAdding(false)}>
        <Form onSubmit={create} submit="Add company">
          <Field label="Company name">
            <input name="name" required maxLength={255} className="field" />
          </Field>
          <Field label="What the company does">
            <textarea name="description" required rows={3} className="field" />
          </Field>
          <Field label="Website">
            <input name="website" type="url" placeholder="https://" required maxLength={255} className="field" />
          </Field>
          <Field label="Logo image">
            <input name="file" type="file" accept="image/*" required className="field" />
          </Field>
        </Form>
      </Dialog>
    </Section>
  );
}
