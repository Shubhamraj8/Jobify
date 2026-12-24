"use client";

import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

export const Loading = () => <p role="status" className="py-16 text-center text-muted">Loading…</p>;

export const Notice = ({ children }: { children: ReactNode }) => (
  <div className="rounded-2xl bg-subtle px-6 py-12 text-center text-muted">{children}</div>
);

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-[0.9375rem] font-semibold">{label}</span>
    {children}
  </label>
);

export const Avatar = ({ src, name, className = "size-12 rounded-xl" }: { src?: string | null; name: string; className?: string }) =>
  src ? (
    <img src={src} alt="" className={`${className} shrink-0 border border-line bg-white object-cover`} />
  ) : (
    <span aria-hidden className={`${className} grid shrink-0 place-items-center border border-line bg-subtle font-semibold`}>
      {name[0]?.toUpperCase()}
    </span>
  );

const STATUS_DOT: Record<string, string> = { Hired: "bg-accent", Rejected: "bg-line" };

export const Status = ({ children }: { children: string }) => (
  <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap">
    <span aria-hidden className={`size-2 rounded-full ${STATUS_DOT[children] ?? "bg-ink"}`} />
    {children}
  </span>
);

export const Facts = ({ facts }: { facts: [string, ReactNode][] }) => (
  <dl className="border-t border-line">
    {facts.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-6 border-b border-line py-3">
        <dt className="text-muted">{label}</dt>
        <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
      </div>
    ))}
  </dl>
);

// settings-style row: what it is on the left, the content on the right
export const Section = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <section className="grid gap-x-12 gap-y-4 border-t border-line py-8 md:grid-cols-[16rem_1fr]">
    <div>
      <h2 className="text-xl">{title}</h2>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

// runs an action and shows its error as a toast
export const useAction = () => {
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
};

export const Form = ({ onSubmit, submit, className = "space-y-4", children }: {
  onSubmit: (data: FormData) => Promise<void>;
  submit: string;
  className?: string;
  children: ReactNode;
}) => {
  const { busy, run } = useAction();
  const handle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(() => onSubmit(data));
  };
  return (
    <form onSubmit={handle} className={className}>
      {children}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : submit}</button>
    </form>
  );
};

export const Dialog = ({ title, open, onClose, children }: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-line bg-page p-5 text-ink backdrop:bg-black/50 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2>{title}</h2>
        <button className="btn-icon" onClick={onClose} aria-label="Close"><X aria-hidden className="size-5" /></button>
      </div>
      {open && children}
    </dialog>
  );
};
