import type { Metadata } from "next";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Selamat datang kembali
        </h1>
        <p className="text-sm text-muted-foreground">
          Masuk untuk melanjutkan progres belajarmu.
        </p>
      </div>

      <LoginForm next={next} />

      <div className="space-y-1.5 rounded-2xl border border-dashed bg-muted/30 p-4 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Ingin mencoba akun demo?</p>
        <p>
          Pelajar: <span className="font-medium">andi@studyhub.demo</span> ·
          Mentor: <span className="font-medium">rina@studyhub.demo</span> ·
          Admin: <span className="font-medium">admin@studyhub.demo</span>
        </p>
        <p>
          Kata sandi: <span className="font-medium">StudyHub123!</span> (tersedia
          setelah data demo di-seed)
        </p>
      </div>
    </div>
  );
}
