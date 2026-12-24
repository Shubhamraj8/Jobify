"use client";

export default function ErrorPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-subtle p-8">
      <h1>This page failed to load</h1>
      <p className="mt-2 text-muted">Reload the page to try again.</p>
      <button className="btn btn-primary mt-4" onClick={() => location.reload()}>Reload</button>
    </div>
  );
}
