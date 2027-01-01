import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { CRMProvider } from "./context/CRMContext";
import QueryProvider from "./providers/QueryProvider";
import { MemberProvider } from "./context/MemberContext";
import AppShell from "./components/AppShell";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "LegalDesk — Lawyer & Case Management CRM",
  description:
    "Complete legal practice management for advocates: clients, cases, hearings, documents, acts, and advocate assignments.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full antialiased", "font-sans", geist.variable)}>
      <body className="min-h-full flex flex-col bg-[#FAF7F0] text-[#1A2538] font-sans">
        <QueryProvider>
          <CRMProvider>
            <Suspense fallback={null}>
              <MemberProvider>
                <AppShell>{children}</AppShell>
              </MemberProvider>
            </Suspense>
          </CRMProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
