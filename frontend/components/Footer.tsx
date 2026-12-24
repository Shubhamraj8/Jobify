import Link from "next/link";
import { Logo } from "./Navbar";

const searches = [
  { label: "By role", param: "title", terms: ["Developer", "Designer", "Analyst", "Marketing", "Sales", "Accounts", "Intern"] },
  { label: "By city", param: "location", terms: ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Kolkata"] },
];

export default function Footer() {
  return (
    <footer className="night bg-page text-ink">
      <div className="mx-auto max-w-[75rem] px-4 py-14 sm:px-8">
        <div className="space-y-6">
          {searches.map(({ label, param, terms }) => (
            <div key={param} className="grid gap-3 md:grid-cols-[8rem_1fr]">
              <h2 className="text-base leading-11 font-semibold tracking-normal">{label}</h2>
              <ul className="flex flex-wrap gap-2">
                {terms.map((term) => (
                  <li key={term}><Link href={`/jobs?${param}=${term}`} className="chip">{term}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-8">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 text-muted">
            <Link href="/jobs" className="py-2.5 hover:text-ink">Jobs</Link>
            <Link href="/register" className="py-2.5 hover:text-ink">Post a job</Link>
            <Link href="/about" className="py-2.5 hover:text-ink">About</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
