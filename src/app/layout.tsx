import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "StudyHub — Belajar bareng jadi lebih seru",
    template: "%s · StudyHub",
  },
  description:
    "StudyHub adalah ruang belajar kolaboratif: temukan materi, gabung kelompok belajar, berdiskusi, kerjakan kuis, dan pantau progres belajarmu.",
  keywords: [
    "belajar online",
    "kelompok belajar",
    "forum diskusi",
    "kuis online",
    "materi pelajaran",
  ],
  openGraph: {
    title: "StudyHub — Belajar bareng jadi lebih seru",
    description:
      "Materi, kelompok belajar, forum, dan kuis dalam satu tempat.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
