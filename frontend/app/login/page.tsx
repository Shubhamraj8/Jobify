"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { Field, Form } from "@/components/ui";
import { api, AUTH } from "@/lib/api";

export default function LoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();

  const login = async (data: FormData) => {
    const { token } = await api<{ token: string }>(`${AUTH}/login`, "POST", Object.fromEntries(data));
    await signIn(token);
    router.push("/account");
  };

  return (
    <AuthCard title="Sign in">
      <Form onSubmit={login} submit="Sign in">
        <Field label="Email"><input name="email" type="email" required autoComplete="email" className="field" /></Field>
        <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className="field" /></Field>
      </Form>
      <p className="flex flex-wrap justify-between gap-2">
        <Link href="/register" className="link">Create an account</Link>
        <Link href="/forgot" className="link">Forgot password?</Link>
      </p>
    </AuthCard>
  );
}
