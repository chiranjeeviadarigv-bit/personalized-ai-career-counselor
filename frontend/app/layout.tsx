import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Career & Life Companion — All 22 Indian Official Languages",
  description: "Voice-first multilingual career & life companion supporting English and all 22 Eighth Schedule Official Languages of India with bilingual responses and native audio.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
