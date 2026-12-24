import StatusEmails from "./StatusEmails";

export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-20">
      <div className="mx-auto w-full max-w-md space-y-7 lg:py-8">
        <h1>{title}</h1>
        {children}
      </div>
      <div className="night hidden flex-col justify-between gap-16 rounded-3xl bg-page p-12 text-ink lg:flex">
        <p className="text-4xl leading-[1.05] font-medium tracking-[-0.03em]">Save your resume once. Apply in one click.</p>
        <StatusEmails />
      </div>
    </div>
  );
}
