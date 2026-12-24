// illustration only: shows what the status emails look like
const emails = [
  ["Your application was updated", "Data Analyst at your next company"],
  ["Your application was updated", "Frontend Engineer"],
  ["Your application was updated", "Accounts Intern"],
];

export default function StatusEmails() {
  return (
    <div aria-hidden className="relative h-32">
      {emails.map(([title, text], i) => (
        <div key={text} className="absolute flex items-center gap-3 rounded-xl border border-line bg-page p-4"
          style={{ top: i * 14, left: (2 - i) * 14, right: (2 - i) * 14, zIndex: i }}>
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-lg font-bold text-accent-ink">j.</span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{title}</p>
            <p className="truncate text-[0.9375rem] text-muted">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
