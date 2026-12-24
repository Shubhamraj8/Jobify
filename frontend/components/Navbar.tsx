"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./ui";

const links = [["Jobs", "/jobs"], ["Resume check", "/#resume-check"], ["Career guide", "/#career-guide"], ["About", "/about"]];

export const Logo = () => (
  <span className="text-2xl font-bold tracking-[-0.05em]">jobify<span className="text-accent">.</span></span>
);

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const account = loading ? null : user ? (
    <>
      <Link href="/account" onClick={close} className="btn border-transparent px-2">
        <Avatar src={user.profile_pic} name={user.name} className="size-8 rounded-full text-sm" />
        My account
      </Link>
      <button className="btn" onClick={() => { signOut(); close(); }}>Sign out</button>
    </>
  ) : (
    <>
      <Link href="/login" onClick={close} className="btn border-transparent">Sign in</Link>
      <Link href="/register" onClick={close} className="btn btn-primary">Create account</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page">
      <div className="mx-auto flex min-h-18 max-w-[75rem] flex-wrap items-center gap-x-10 px-4 sm:px-8">
        <Link href="/" onClick={close} className="flex min-h-11 items-center"><Logo /></Link>
        <div className="ml-auto flex items-center gap-1 lg:order-last">
          <button className="btn-icon" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label="Switch between light and dark theme">
            <Moon aria-hidden className="size-5 dark:hidden" />
            <Sun aria-hidden className="hidden size-5 dark:block" />
          </button>
          <div className="hidden items-center gap-1 lg:flex">{account}</div>
          <button className="btn-icon lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label="Menu">
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
        <div id="menu" className={`${open ? "block" : "hidden"} w-full pb-5 lg:block lg:w-auto lg:pb-0`}>
          <nav aria-label="Main" className="flex flex-col text-lg lg:flex-row lg:gap-7 lg:text-[0.9375rem]">
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}
                className="py-2.5 font-medium text-muted hover:text-ink aria-[current]:text-ink">
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-2 lg:hidden">{account}</div>
        </div>
      </div>
    </header>
  );
}
