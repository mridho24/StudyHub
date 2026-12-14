# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pelajar SMA dan mahasiswa di Indonesia yang belajar mandiri atau bareng teman, sering membuka web dari HP maupun laptop. Pekerjaan utama mereka: memahami materi pelajaran, berlatih lewat kuis, bertanya dan berdiskusi, mencatat hal penting, serta melihat perkembangan belajar sendiri.

Peran lain yang terkonfirmasi: mentor (menulis materi dan kuis, mengelola grup) dan admin (memoderasi materi, laporan, dan peran pengguna).

## Product Purpose

StudyHub adalah ruang belajar sosial berbahasa Indonesia. Produk ini menyatukan materi, kelompok belajar, forum diskusi, kuis, catatan, dan progres dalam satu tempat, sehingga pelajar tidak perlu berpindah-pindah aplikasi. Keberhasilan berarti pelajar kembali secara rutin, menyelesaikan materi dan kuis, ikut berdiskusi, dan merasa kemajuannya terlihat.

## Positioning

Satu alur belajar sosial: materi, grup, forum, kuis, catatan, progres, dan peringkat saling terhubung sebagai satu pengalaman, bukan kumpulan fitur terpisah. Progres tidak dicatat manual, melainkan diturunkan dari aktivitas belajar nyata (membaca, menyelesaikan materi, menjawab, mengerjakan kuis).

## Operating Context

- Web app dijalankan di browser desktop dan mobile; Bahasa Indonesia sebagai bahasa antarmuka.
- Pengguna masuk dengan akun, melengkapi onboarding (tingkat pendidikan, minat), lalu memakai sidebar navigasi untuk berpindah area.
- Alur khas: temukan materi → tandai selesai → diskusikan di forum atau grup → kerjakan kuis → tinjau hasil → pantau XP, streak, badge, dan peringkat.
- Mentor menulis materi/kuis lewat form dan pembuat kuis; admin memakai panel moderasi.
- Tersedia mode terang dan gelap.

## Capabilities and Constraints

Fitur MVP yang sudah ada: pustaka materi (cari, filter, rating, bookmark, tandai selesai, penulisan oleh mentor), kelompok belajar (publik/privat, permintaan bergabung, agenda, diskusi internal), forum (thread, jawaban, vote, jawaban terbaik), kuis (pilihan ganda, benar/salah, isian singkat, timer, penilaian server, pembahasan), catatan pribadi, target belajar, grafik aktivitas 30 hari, badge, papan peringkat (mingguan/bulanan/sepanjang waktu), notifikasi, pengaturan profil, dan panel admin.

Batasan yang terkonfirmasi:

- Stack: Next.js App Router + Server Actions, Supabase (Auth, Postgres dengan RLS, Storage). Tidak ada server API terpisah.
- Tidak ada pembayaran, langganan, atau integrasi AI berbayar.
- Data yang dipakai adalah data demo fiktif yang realistis; belum ada pengguna atau metrik nyata.
- Standar aksesibilitas formal belum ditetapkan (belum diputuskan).
- Konten hanya dalam Bahasa Indonesia.

## Brand Commitments

- Nama: StudyHub.
- Bahasa: Indonesia, nada ramah dan suportif untuk pelajar.
- Kepribadian: playful dan ramah pelajar, bukan korporat.
- Aksen visual ungu (violet) sebagai identitas warna, dengan mode terang/gelap.
- Logo StudyHub sudah ada di repo.

## Evidence on Hand

- Data demo di `scripts/seed-demo.mjs`: 7 kategori, 6 badge, 3 akun demo (Andi/pelajar, Rina/mentor, Admin), 13 materi, 2 kuis (9 soal), 3 grup, 3 diskusi forum beserta jawaban, 14 aktivitas belajar, 3 notifikasi.
- Spesifikasi produk awal di `StudyHub Plan.txt` (lokal, tidak di-commit).
- Tidak ada testimoni, studi kasus, angka pengguna, atau logo mitra. Jangan membuat klaim tersebut.

## Product Principles

1. Satu alur, bukan banyak aplikasi: setiap fitur harus mengarahkan kembali ke belajar berikutnya.
2. Progres harus terlihat dan jujur: XP, streak, badge, dan peringkat berasal dari aktivitas nyata.
3. Belajar terasa sosial: bertanya, menjawab, dan belajar bareng kelompok kecil adalah bagian inti.
4. Ramah pelajar Indonesia: bahasa, contoh, dan nada terasa dekat, tidak menggurui.
5. Cepat dipakai di HP: alur utama harus nyaman dengan satu tangan dan koneksi biasa.

## Accessibility & Inclusion

- Bahasa antarmuka Indonesia; mode terang dan gelap tersedia.
- Standar aksesibilitas formal (mis. WCAG) belum ditetapkan oleh pemilik produk.
