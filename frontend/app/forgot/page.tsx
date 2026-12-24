"use client";

import { useState } from "react";
import AuthCard from "@/components/AuthCard";
import { Field, Form } from "@/components/ui";
import { api, AUTH } from "@/lib/api";

export default function ForgotPage() {
  const [sent, setSent] = useState(false);

  const send = async (data: FormData) => {
    await api(`${AUTH}/forgot`, "POST", Object.fromEntries(data));
    setSent(true);
  };

  return (
    <AuthCard title="Reset your password">
      {sent ? <p role="status">If that email has an account, a reset link is on its way. It works for 15 minutes.</p> : (
        <Form onSubmit={send} submit="Send reset link">
          <Field label="Email"><input name="email" type="email" required autoComplete="email" className="field" /></Field>
        </Form>
      )}
    </AuthCard>
  );
}
