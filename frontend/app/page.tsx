import Link from "next/link";
import CareerGuide from "@/components/CareerGuide";
import HeroBoard from "@/components/HeroBoard";
import ResumeCheck from "@/components/ResumeCheck";
import StatusEmails from "@/components/StatusEmails";

const hiring = [
  ["Add your company", "A name, a logo and what you do. You can run up to three companies from one account."],
  ["Post the job", "Set the pay, place and type of work. Edit it or close it whenever you want."],
  ["Decide on applicants", "Open profiles and resumes, then mark each person hired or rejected. We email them for you."],
];

export default function Home() {
  return (
    <div>
      <section className="pb-20 sm:pb-28">
        <div className="mx-auto max-w-3xl pt-4 pb-12 text-center sm:pt-12 sm:pb-16">
          <h1 className="display">Find work.<br />Hear back.</h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-muted sm:text-xl">
            Apply with one saved resume, and get an email when a recruiter updates your application.
          </p>
        </div>
        <HeroBoard />
      </section>

      <section className="pb-20 sm:pb-28">
        <h2 className="max-w-2xl text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">Be ready before you hit apply</h2>
        <div className="mt-10 grid items-start gap-4 lg:grid-cols-2">
          <ResumeCheck />
          <CareerGuide />
          <div className="rounded-3xl bg-subtle p-6 sm:p-8 lg:col-span-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="mb-8 lg:mb-0">
              <h3 className="text-2xl font-medium tracking-[-0.02em]">No more guessing where you stand</h3>
              <p className="mt-2 text-muted">Every application sits in your account with its status, and any change lands in your inbox.</p>
            </div>
            <StatusEmails />
          </div>
        </div>
      </section>

      <section className="night bleed -mb-10 pt-20 sm:-mb-14 sm:pt-28">
        <div className="grid gap-12 border-b border-line pb-20 sm:pb-28 lg:grid-cols-2 lg:gap-24">
          <div>
            <h2 className="text-5xl leading-none tracking-[-0.035em] sm:text-6xl">Hiring? Keep every applicant in one place.</h2>
            <Link href="/register" className="btn btn-accent mt-9 min-h-13 px-6 text-base">Post a job</Link>
          </div>
          <ul>
            {hiring.map(([title, text]) => (
              <li key={title} className="border-b border-line py-6 first:pt-0 last:border-0 last:pb-0">
                <h3 className="text-xl">{title}</h3>
                <p className="mt-1.5 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
