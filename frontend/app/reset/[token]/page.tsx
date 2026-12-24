"use client";

import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AuthCard from "@/components/AuthCard";
import { Field, Form } from "@/components/ui";
import { api, AUTH } from "@/lib/api";

export default function ResetPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();

  const reset = async (data: FormData) => {
    const { message } = await api(`${AUTH}/reset/${token}`, "POST", Object.fromEntries(data));
    toast.success(message);
    router.push("/login");
  };

  return (
    <AuthCard title="Choose a new password">
      <Form onSubmit={reset} submit="Save password">
        <Field label="New password (8 characters or more)">
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className="field" />
        </Field>
      </Form>
    </AuthCard>
  );
}
