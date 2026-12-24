"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthCard from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { Field, Form } from "@/components/ui";
import { api, AUTH } from "@/lib/api";

export default function RegisterPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState("jobseeker");

  const register = async (data: FormData) => {
    const { token } = await api<{ token: string }>(`${AUTH}/register`, "POST", data);
    await signIn(token);
    router.push("/account");
  };

  return (
    <AuthCard title="Create an account">
      <Form onSubmit={register} submit="Create account">
        <fieldset>
          <legend className="mb-1.5 text-[0.9375rem] font-semibold">I want to</legend>
          <div className="grid grid-cols-2 gap-2">
            {[["jobseeker", "Find a job"], ["recruiter", "Hire people"]].map(([value, label]) => (
              <label key={value} className="btn relative cursor-pointer has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Full name"><input name="name" required maxLength={255} autoComplete="name" className="field" /></Field>
        <Field label="Email"><input name="email" type="email" required maxLength={255} autoComplete="email" className="field" /></Field>
        <Field label="Password (8 characters or more)"><input name="password" type="password" required minLength={8} autoComplete="new-password" className="field" /></Field>
        <Field label="Phone number"><input name="phoneNumber" type="tel" required maxLength={20} autoComplete="tel" className="field" /></Field>
        {role === "jobseeker" && (
          <>
            <Field label="Resume (PDF)"><input name="file" type="file" accept="application/pdf" required className="field" /></Field>
            <Field label="Bio (optional)"><textarea name="bio" rows={3} className="field" /></Field>
          </>
        )}
      </Form>
      <p >Already have an account? <Link href="/login" className="link">Sign in</Link></p>
    </AuthCard>
  );
}
