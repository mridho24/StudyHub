import Link from "next/link";
import { Compass, Home, LayoutDashboard } from "lucide-react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="bg-dots relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 -z-10 bg-hero-glow" aria-hidden />

      <div className="w-full max-w-md text-center">
        <Logo className="justify-center" href="/" />

        <p className="mt-8 text-7xl font-black tracking-tight text-gradient sm:text-8xl">
          404
        </p>

        <div className="mx-auto mt-2 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Compass className="size-7" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
          Halaman ini tersesat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Mungkin tautannya salah, atau materinya sudah dipindahkan. Yuk kembali
          menjelajah!
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button render={<Link href="/dashboard" />}>
            <LayoutDashboard className="size-4" />
            Ke dashboard
          </Button>
          <Button variant="outline" render={<Link href="/" />}>
            <Home className="size-4" />
            Halaman utama
          </Button>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          Tersandung terus? Coba jelajahi{" "}
          <Link
            href="/materials"
            className="font-semibold text-primary hover:underline"
          >
            materi belajar
          </Link>{" "}
          atau tanya di{" "}
          <Link
            href="/forum"
            className="font-semibold text-primary hover:underline"
          >
            forum diskusi
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
