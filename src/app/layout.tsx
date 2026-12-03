import type { Metadata } from "next";
import "./globals.css";
import { ProjectProvider } from "@/context/ProjectContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "ClauseGuard — Smart B2B Service & Retainer Scope Auditor",
  description:
    "Track baseline deliverables, detect scope creep with Groq AI, estimate billable impact, and draft change-order addendums.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <ProjectProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </ProjectProvider>
      </body>
    </html>
  );
}
