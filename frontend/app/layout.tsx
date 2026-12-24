import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/AuthProvider";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Jobify | Find a job or hire for one",
  description: "Search jobs, apply with your saved resume, and get AI feedback on your career and resume.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${hanken.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
          <AuthProvider>
            <Navbar />
            <main className="mx-auto w-full max-w-[75rem] flex-1 px-4 py-10 sm:px-8 sm:py-14">{children}</main>
            <Footer />
          </AuthProvider>
          <Toaster toastOptions={{ success: { iconTheme: { primary: "var(--accent)", secondary: "var(--accent-ink)" } }, style: { background: "var(--page)", color: "var(--ink)", border: "1px solid var(--line)" } }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
