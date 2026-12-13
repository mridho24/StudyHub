# StudyHub 🎓

Platform belajar kolaboratif berbahasa Indonesia: perpustakaan materi, kelompok belajar, forum diskusi, kuis interaktif, catatan pribadi, progres belajar, papan peringkat, dan notifikasi — dibungkus dalam antarmuka yang playful dan ramah pelajar.

> Proyek portofolio. Dibangun dengan Next.js App Router, Supabase (Postgres + Auth + Storage), dan Tailwind CSS.

## Fitur

- **Materi belajar** — pencarian & filter kategori, Markdown yang aman (XSS-safe), rating, bookmark, penanda selesai, unggah materi oleh mentor/admin dengan alur review.
- **Kelompok belajar** — grup publik/privat, permintaan bergabung + persetujuan pemilik, agenda pertemuan, diskusi internal.
- **Forum diskusi** — thread dengan kategori, voting jawaban, jawaban terbaik, komentar, filter belum terjawab/terjawab.
- **Kuis** — pembuat kuis untuk mentor (pilihan ganda, benar/salah, isian singkat), timer, penilaian otomatis di server, pembahasan jawaban, dan riwayat percobaan.
- **Catatan pribadi** — CRUD catatan, sematkan (pin), kaitkan ke materi/kategori.
- **Progres & gamifikasi** — XP, level, streak, badge, target belajar harian/mingguan/bulanan.
- **Papan peringkat** — filter mingguan, bulanan, sepanjang waktu.
- **Notifikasi** — jawaban forum, jawaban terbaik, badge, aktivitas kelompok.
- **Admin panel** — kelola peran pengguna, moderasi materi, dan laporan komunitas.
- **Lainnya** — mode terang/gelap, onboarding, profil publik, desain responsif.

## Teknologi

| Lapisan | Pilihan |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions) |
| UI | React 19, Tailwind CSS v4, shadcn/ui (Base UI) |
| Database & Auth | Supabase Postgres, Supabase Auth, RLS |
| Validasi | Zod + React Hook Form |
| Markdown | react-markdown + remark-gfm |
| Lainnya | next-themes, sonner, lucide-react, date-fns |

## Struktur singkat

```
supabase/migrations/0001_init.sql   # skema, RLS, trigger, RPC (jalankan di SQL Editor)
supabase/migrations/0002_fix_submit_quiz_attempt.sql  # perbaikan RPC penilaian kuis
scripts/seed-demo.mjs               # data demo idempoten (kategori, user, materi, kuis, grup, forum)
src/app/(app)/                      # halaman setelah login (dashboard, materi, grup, forum, kuis, ...)
src/app/(auth)/                     # login & register
src/lib/actions/                    # Server Actions per domain
src/lib/supabase/                   # client, server, dan admin client
src/types/database.ts               # tipe Database untuk PostgREST
```

## Menjalankan secara lokal

### 1. Prasyarat

- Node.js 20+
- Proyek Supabase (gratis)

### 2. Environment

Salin `.env.example` menjadi `.env.local`, lalu isi dari **Supabase Dashboard → Project Settings → API**:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<secret-or-service-role-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Skema database

Buka **SQL Editor** di Supabase, tempel seluruh isi `supabase/migrations/0001_init.sql`, lalu jalankan. File ini membuat enum, tabel, kebijakan RLS, trigger XP/streak/badge, serta RPC (`get_leaderboard`, `get_quiz_questions`, `submit_quiz_attempt`, `mark_best_answer`).

Lanjutkan dengan `supabase/migrations/0002_fix_submit_quiz_attempt.sql` (satu kali). File ini membuat ulang RPC `submit_quiz_attempt` agar tidak error `column reference "question_id" is ambiguous` saat jawaban kuis dikirim. Urutan file penting: jalankan `0001` dulu, baru `0002`.

### 4. Data demo

```bash
node scripts/seed-demo.mjs
```

Script ini idempoten dan membuat 7 kategori, 6 badge, 3 akun demo, 13 materi, 2 kuis (9 soal), 3 kelompok belajar, dan thread forum beserta jawabannya. Membutuhkan `SUPABASE_SERVICE_ROLE_KEY` di `.env.local`.

### 5. Jalankan aplikasi

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### 6. Pengaturan Auth Supabase

Di **Authentication → URL Configuration**:

- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/auth/callback`

Untuk pengembangan lokal, nonaktifkan **Confirm email** agar akun demo bisa langsung masuk.

## Akun demo

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Pelajar | `andi@studyhub.demo` | `StudyHub123!` |
| Mentor | `rina@studyhub.demo` | `StudyHub123!` |
| Admin | `admin@studyhub.demo` | `StudyHub123!` |

## Catatan keamanan

- Semua tabel dilindungi **Row Level Security**; penulisan lintas pengguna hanya lewat kebijakan atau RPC `security definer` yang memvalidasi pemilik.
- Kunci jawaban kuis tidak pernah dikirim ke klien saat mengerjakan: soal diambil lewat `get_quiz_questions`, penilaian dilakukan di server lewat `submit_quiz_attempt`.
- Markdown dirender dengan `react-markdown` tanpa `dangerouslySetInnerHTML`.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server (seed script & operasi admin tertentu), tidak pernah diekspos ke browser.

## Skrip

```bash
npm run dev     # server pengembangan
npm run build   # build produksi + type check
npm run start   # jalankan hasil build
npm run lint    # ESLint
```
