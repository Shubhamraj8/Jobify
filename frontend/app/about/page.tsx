import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
      <h1>About Jobify</h1>
      <p>Jobify connects people looking for work with the recruiters hiring for it.</p>
      <p>Job seekers keep one profile with their resume and skills, apply in one click, and get an email when an application is updated.</p>
      <p>Recruiters add their companies, post jobs, and review every applicant in one place.</p>
      <Link href="/jobs" className="btn btn-primary">Browse jobs</Link>
    </div>
  );
}
