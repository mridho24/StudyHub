---
name: StudyHub
description: Ruang belajar sosial berbahasa Indonesia — materi, grup, forum, dan kuis dalam satu alur.
colors:
  ink-violet: "oklch(0.54 0.21 288)"
  ink-violet-bright: "oklch(0.71 0.17 290)"
  paper: "oklch(0.985 0.006 290)"
  card-paper: "oklch(1 0 0)"
  ink: "oklch(0.23 0.03 288)"
  muted-paper: "oklch(0.965 0.012 290)"
  pencil: "oklch(0.53 0.035 288)"
  margin-line: "oklch(0.915 0.016 290)"
  highlighter-amber: "oklch(0.78 0.15 75)"
  sticker-green: "oklch(0.62 0.16 158)"
  correction-red: "oklch(0.577 0.245 27.325)"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "10px"
  md: "13px"
  lg: "16px"
  xl: "22px"
  2xl: "29px"
  3xl: "35px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink-violet}"
    textColor: "oklch(0.99 0.005 290)"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "color-mix(in oklch, {colors.ink-violet} 80%, transparent)"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "36px"
  button-secondary:
    backgroundColor: "oklch(0.96 0.02 292)"
    textColor: "oklch(0.34 0.06 290)"
    rounded: "{rounded.lg}"
    height: "36px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "32px"
  card:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  badge-pill:
    backgroundColor: "{colors.ink-violet}"
    textColor: "oklch(0.99 0.005 290)"
    rounded: "{rounded.pill}"
    padding: "0 8px"
    height: "20px"
---

# Design System: StudyHub

## Overview

**Creative North Star: "Meja Belajar & Stabilo"**

StudyHub terasa seperti meja belajar yang dirapikan bareng teman: kertas, catatan bertanda stabilo, dan hal-hal yang ditempel sebagai pengingat. Arahnya berani dan ekspresif, bukan tenang dan minimal — tetapi keberanian itu dipakai untuk membuat belajar terasa hidup, bukan untuk pamer efek.

Netralnya berasal dari kertas: latar putih kehangatan ungu tipis, kartu putih bersih, garis margin abu-abu ungu. Aksennya satu warna utama: tinta ungu (oklch 0.54 0.21 288) yang dipakai seperti stabilo — menandai hal penting, bukan mewarnai semuanya. Amber dan hijau hanya muncul sebagai penanda status (highlight, berhasil).

Kesan "ekspresif" dibangun lewat komposisi yang sedikit miring (kartu landing dirotasi ±2°), sudut yang besar, label tebal, dan tumpukan kertas; bukan lewat gradient neon, glow berlebihan, maskot, atau confetti. Hindari tiga anti-referensi yang disepakati: dashboard SaaS korporat, tiruan Duolingo, dan estetika neon/AI.

**Key Characteristics:**
- Kertas hangat + tinta ungu; satu aksen utama per layar.
- Sudut besar (16–35px) dan label tebal; garis tipis sebagai penggaris.
- Kartu terasa seperti lembaran yang ditumpuk, sesekali miring 1–2°.
- Bahasa Indonesia, nada ramah dan suportif, tidak menggurui.

## Colors

Palet satu aksen: tinta ungu di atas kertas netral, dengan penanda status yang dipakai hemat.

### Primary
- **Tinta Stabilo Ungu** (oklch(0.54 0.21 288)): tombol utama, tautan, ikon aktif, isi progress bar, penanda pilihan benar.
- **Ungu Stabilo Terang** (oklch(0.71 0.17 290)): pengganti primary di mode gelap agar tetap terbaca di kertas gelap.
- **Kertas Ungu Muda** (oklch(0.96 0.02 292)): latar sekunder, badge netral, hover lembut.

### Neutral
- **Kertas** (oklch(0.985 0.006 290)): latar halaman; di mode gelap menjadi oklch(0.17 0.018 288).
- **Kertas Kartu** (oklch(1 0 0)): permukaan kartu dan dialog; mode gelap oklch(0.215 0.022 288).
- **Tinta** (oklch(0.23 0.03 288)): teks utama; mode gelap oklch(0.96 0.01 290).
- **Pensil** (oklch(0.53 0.035 288)): teks sekunder, keterangan, placeholder.
- **Garis Margin** (oklch(0.915 0.016 290)): border, pemisah, garis tabel.

### Named Rules

**The Highlighter Rule.** Ungu menandai tindakan dan hal yang penting. Jika satu layar memakai ungu di semua elemen, tidak ada yang tersorot.

**The Two-Ink Rule.** Hanya satu aksen sekunder (amber, hijau, atau merah) yang boleh muncul per layar, dan hanya untuk status — bukan dekorasi.

## Typography

**Display / Body / Label Fonts:** Plus Jakarta Sans (fallback system-ui), dengan JetBrains Mono untuk kode. Plus Jakarta Sans memberi ketegasan geometris yang ramah; huruf tebal dipakai untuk judul dan label, bukan untuk paragraf.

### Hierarchy
- **Display** (800, 60px, 1.05, -0.025em): hero landing saja, maksimal dua baris.
- **Headline** (800, 36px, 1.15, -0.02em): judul halaman dan bagian besar; turun ke 30px di layar kecil.
- **Title** (700, 18px, 1.4): judul kartu, nama materi, judul dialog.
- **Body** (400, 16px, 1.625): isi materi dan diskusi; teks sekunder memakai **Pensil**.
- **Label** (600, 12.8–14px): tombol, badge, metadata; huruf kapital dengan tracking lebar hanya untuk judul kelompok di sidebar (10.9px, uppercase, tracking-widest).

Kode dan blok pre memakai **JetBrains Mono** 13.6px dengan latar **Kertas Ungu Muda**.

## Layout

- Sidebar tetap 256px (`w-64`) di layar ≥1024px; di bawahnya navigasi menjadi sheet dari kiri (`w-72`).
- Topbar sticky setinggi 64px (`h-16`) dengan latar `background/80` dan `backdrop-blur-md`; konten di dalam `max-w-6xl`.
- Area utama memakai `max-w-6xl` dengan padding 16px (mobile), 24px (sm), 32px (lg); jarak vertikal halaman 24–32px.
- Landing memakai kolom tunggal dengan hero dua kolom di layar besar; visual pendamping berupa dua kartu bertumpuk dan sedikit miring.
- Grid daftar: 1 kolom di mobile, 2 di sm, 3 di lg untuk kartu materi/kuis/grup; form memakai satu kolom lebar maksimum ~640px.

## Elevation & Depth

Kedalaman datang dari tumpukan kertas, bukan bayangan dramatis. Permukaan standar memakai `shadow-soft`:

```
0 1px 2px color-mix(in oklch, var(--foreground) 6%, transparent),
0 12px 32px -12px color-mix(in oklch, var(--foreground) 18%, transparent)
```

Kartu di dalam aplikasi juga memakai `ring-1 ring-foreground/10`; border tipis menjaga bentuk saat bayangan tidak terlihat (mode gelap). Efek "tumpukan" dicapai dengan kartu kedua di belakang, rotasi 1–2°, atau offset kecil — bukan dengan bayangan lebih gelap.

**The Paper Stack Rule.** Satu kartu = satu lembar. Jika butuh penekanan, tambahkan lembar kedua atau miringkan sedikit; jangan menambah bayangan berat atau glow.

## Shapes

- **Tombol & input:** radius 16px (`rounded-lg`), tinggi 32–36px; tombol hero naik ke 48px.
- **Kartu dalam aplikasi:** 22px (`rounded-xl`); kartu landing 35px (`rounded-3xl`).
- **Badge, avatar, progress:** pil penuh (`rounded-full` / `rounded-4xl`).
- **Kartu landing:** sudut 29–35px, border tipis, boleh dirotasi 1.5–2°.
- Garis 1px selalu tipis dan netral; tidak ada border tebal berwarna selain status.

## Components

**Buttons.** Ungu penuh untuk aksi utama, outline untuk aksi sekunder, ghost untuk aksi di dalam baris. Tinggi 24/28/32/36px, radius 16px, teks 14px medium, ikon 16px. Hover menggelapkan ungu ke 80% opasitas; active bergeser 1px ke bawah; focus memakai ring ungu 3px; disabled 50% opasitas.

**Cards.** Kertas putih, radius 22px, padding 16px, judul 18px tebal, deskripsi 14px **Pensil**. Di landing, kartu boleh miring dan bertumpuk. Jangan memakai kartu untuk setiap blok teks; paragraf panjang tinggal di kertas dasar.

**Inputs.** Tinggi 32px, radius 16px, border **Garis Margin**, latar transparan; focus mengubah border ke ungu dengan ring 3px; error memakai **Merah Koreksi** pada border dan ring.

**Badges.** Pil 20px, teks 12px medium. Varian utama ungu penuh; varian sekunder memakai **Kertas Ungu Muda**; status memakai warna status dengan latar 10–15%.

**Navigation.** Item sidebar radius 22px, padding 12px, ikon 18px. Aktif: latar `primary/12` + teks ungu; tidak aktif: **Pensil** dengan hover latar `sidebar-accent`. Topbar memuat pencarian dan tombol notifikasi; di mobile, menu dibuka lewat sheet.

**Progress & Stats.** Track **Kertas Ungu Muda**, isi ungu, tinggi 6–8px, pil penuh. Angka statistik memakai 700–800 dengan label kecil **Pensil**; grafik aktivitas memakai ungu dengan batang radius penuh.

**Markdown Content.** Teks 15.2px, line-height 28px. Heading memakai skala 24/20/18px tebal; blockquote bergaris kiri ungu 4px dengan latar **Kertas Ungu Muda**; kode inline berlatar sama, blok kode radius 22px dengan border.

## Do's and Don'ts

### Do:
- **Do** pakai **Tinta Stabilo Ungu** hanya untuk aksi, tautan, dan penanda aktif.
- **Do** pertahankan radius 16px untuk kontrol dan 22px untuk kartu dalam aplikasi.
- **Do** beri setiap kartu border tipis atau `ring-foreground/10` agar tetap terbaca di mode gelap.
- **Do** pakai rotasi 1–2° dan tumpukan kertas untuk momen ekspresif di landing.
- **Do** tulis label dan pesan dalam Bahasa Indonesia yang ramah dan singkat.

### Don't:
- **Don't** memakai gradient neon, glow berlebihan, atau ikon bergaya "AI generik".
- **Don't** meniru dashboard SaaS korporat: hindari panel abu-abu tanpa aksen dan grafik tanpa karakter.
- **Don't** meniru Duolingo: tanpa maskot, confetti berlebihan, atau reward yang ramai.
- **Don't** memakai lebih dari satu aksen sekunder dalam satu layar.
- **Don't** memakai bayangan gelap besar sebagai satu-satunya pemisah permukaan.
