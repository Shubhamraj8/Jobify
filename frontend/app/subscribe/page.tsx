"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { Loading, Notice, useAction } from "@/components/ui";
import { api, PAYMENT, useFetch } from "@/lib/api";
import { formatDate, isSubscribed } from "@/lib/types";

interface Checkout {
  message?: string;
  subscription?: string;
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  prefill: object;
}

type RazorpayWindow = Window & { Razorpay?: new (options: object) => { open: () => void } };

const benefits = [
  "Covers every application you send while it's active",
  "They carry a Priority label",
  "One payment. It doesn't renew by itself",
];

export default function SubscribePage() {
  const { user, loading, refresh } = useAuth();
  const { data: plan, error } = useFetch<{ amount: number; days: number }>(`${PAYMENT}/plan`);
  const { busy, run } = useAction();

  if (error) return <Notice>{error}</Notice>;
  if (loading || !plan) return <Loading />;

  const confirm = (payment: object) =>
    run(async () => {
      const { message } = await api(`${PAYMENT}/verify`, "POST", payment);
      await refresh();
      toast.success(message);
    });

  const pay = () =>
    run(async () => {
      const { Razorpay } = window as RazorpayWindow;
      if (!Razorpay) throw new Error("The payment window didn't load. Check your connection and reload the page.");

      const order = await api<Checkout>(`${PAYMENT}/checkout`, "POST");
      if (order.message) {
        await refresh();
        toast.success(order.message);
        return;
      }
      new Razorpay({
        ...order,
        name: "Jobify",
        description: `Priority plan, ${plan.days} days`,
        theme: { color: "#cc3d17" },
        handler: confirm,
      }).open();
    });

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div>
        <h1 className="sm:text-6xl">Get read first</h1>
        <p className="mt-5 max-w-md text-xl text-muted">
          The Priority plan puts your applications at the top of the recruiter&apos;s list for {plan.days} days.
        </p>
      </div>

      <div className="group-box p-6 sm:p-8">
        <p className="text-5xl font-medium tracking-[-0.03em]">₹{plan.amount / 100}</p>
        <p className="mt-1 text-muted">for {plan.days} days</p>
        <ul className="my-7 space-y-3 border-y border-line py-6">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex gap-3"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />{benefit}</li>
          ))}
        </ul>
        {!user ? <Link href="/login" className="btn btn-primary w-full">Sign in to subscribe</Link>
          : user.role === "recruiter" ? <p className="text-muted">This plan is for job seekers.</p>
          : isSubscribed(user) ? (
            <p className="text-lg"><span className="font-semibold text-accent">Your plan is active</span> until {formatDate(user.subscription!)}. <Link href="/jobs" className="link">Find jobs</Link></p>
          ) : (
            <button className="btn btn-accent min-h-13 w-full text-base" onClick={pay} disabled={busy}>{busy ? "Please wait…" : "Subscribe"}</button>
          )}
      </div>
    </div>
  );
}
