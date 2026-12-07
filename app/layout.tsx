import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BriefReady — Turn Vague Project Requests into Clear Briefs",
  description:
    "Identify what is confirmed, unclear, and missing in client project requests before development begins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#111214] text-zinc-100 selection:bg-[#6545F5]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
