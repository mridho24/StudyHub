import type { Metadata } from "next";

import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Daftar",
};

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Buat akun StudyHub
        </h1>
        <p className="text-sm text-muted-foreground">
          Gratis. Mulai belajar bareng dalam satu menit.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
