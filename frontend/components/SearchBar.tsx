import Form from "next/form";

const row = "flex min-w-0 items-center gap-3 font-semibold whitespace-nowrap";
const input = "field min-w-0 flex-1 font-semibold placeholder:font-normal";

export default function SearchBar({ title = "", location = "" }: { title?: string; location?: string }) {
  return (
    <Form action="/jobs" role="search" className="flex flex-col gap-3 bg-subtle p-4 sm:p-5 md:flex-row md:items-center">
      <label className={`${row} md:flex-[1.3]`}>
        Show me
        <input name="title" defaultValue={title} aria-label="Job title" placeholder="any role" className={input} />
      </label>
      <label className={`${row} md:flex-1`}>
        <span className="md:hidden">hiring in</span>
        <span className="hidden md:inline">roles hiring in</span>
        <input name="location" defaultValue={location} aria-label="City" placeholder="any city" className={input} />
      </label>
      <button className="btn btn-primary px-6">Search</button>
    </Form>
  );
}
