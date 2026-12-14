/**
 * Seed data demo StudyHub.
 *
 * Jalankan setelah migrasi 0001_init.sql dieksekusi di Supabase SQL Editor:
 *   node scripts/seed-demo.mjs
 *
 * Script ini idempoten: aman dijalankan berulang.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();

function loadEnv() {
  const file = path.join(root, ".env.local");
  const env = {};
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib ada di .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function check({ data, error }, label) {
  if (error) {
    throw new Error(`${label}: ${error.message}${error.details ? ` (${error.details})` : ""}`);
  }
  return data;
}

const DEMO_PASSWORD = "StudyHub123!";

const DEMO_USERS = [
  {
    email: "andi@studyhub.demo",
    username: "andi",
    full_name: "Andi Pratama",
    role: "student",
    education_level: "Mahasiswa",
    interests: ["pemrograman", "desain-grafis"],
    bio: "Mahasiswa informatika yang sedang belajar web development.",
  },
  {
    email: "rina@studyhub.demo",
    username: "rina_mentor",
    full_name: "Rina Kartika",
    role: "mentor",
    education_level: "S1 Teknik Informatika",
    interests: ["pemrograman", "matematika"],
    bio: "Mentor front-end dan pengajar pemrograman web.",
  },
  {
    email: "admin@studyhub.demo",
    username: "admin",
    full_name: "Admin StudyHub",
    role: "admin",
    education_level: "-",
    interests: [],
    bio: "Pengelola platform StudyHub.",
  },
];

const CATEGORIES = [
  { slug: "pemrograman", name: "Pemrograman & Teknologi", icon: "Code2", color: "violet", sort_order: 1, description: "Belajar coding, web, dan teknologi dari dasar sampai mahir." },
  { slug: "matematika", name: "Matematika", icon: "Sigma", color: "sky", sort_order: 2, description: "Aljabar, kalkulus, statistika, dan logika." },
  { slug: "bahasa-inggris", name: "Bahasa Inggris", icon: "Languages", color: "amber", sort_order: 3, description: "Grammar, speaking, writing, dan persiapan tes." },
  { slug: "sains", name: "Sains", icon: "FlaskConical", color: "emerald", sort_order: 4, description: "Fisika, kimia, biologi, dan ilmu pengetahuan alam." },
  { slug: "desain-grafis", name: "Desain Grafis", icon: "Palette", color: "rose", sort_order: 5, description: "Prinsip desain, UI/UX, dan alat desain populer." },
  { slug: "ekonomi-bisnis", name: "Ekonomi & Bisnis", icon: "TrendingUp", color: "orange", sort_order: 6, description: "Akuntansi, manajemen, dan kewirausahaan." },
  { slug: "pendidikan-umum", name: "Pendidikan Umum", icon: "GraduationCap", color: "teal", sort_order: 7, description: "Teknik belajar, manajemen waktu, dan pengembangan diri." },
];

const BADGES = [
  { code: "first_step", name: "Langkah Pertama", description: "Menyelesaikan materi pertamamu.", icon: "Footprints", points: 5 },
  { code: "quiz_rookie", name: "Pemula Kuis", description: "Menyelesaikan kuis pertamamu.", icon: "Puzzle", points: 10 },
  { code: "perfect_score", name: "Nilai Sempurna", description: "Mendapat nilai 100 pada sebuah kuis.", icon: "Star", points: 20 },
  { code: "streak_7", name: "Konsisten 7 Hari", description: "Belajar selama 7 hari berturut-turut.", icon: "Flame", points: 30 },
  { code: "helper", name: "Si Penolong", description: "Menjawab pertanyaan di forum.", icon: "HeartHandshake", points: 10 },
  { code: "contributor", name: "Kontributor", description: "Membagikan 5 materi berkualitas.", icon: "BookOpen", points: 25 },
];

const MATERIALS = [
  {
    slug: "dasar-html-untuk-pemula",
    title: "Dasar HTML untuk Pemula",
    category: "pemrograman",
    difficulty: "beginner",
    estimated_minutes: 15,
    tags: ["html", "web", "pemula"],
    summary: "Kenali struktur halaman web, tag penting, dan cara membuat halaman pertamamu.",
    content: `# Dasar HTML untuk Pemula

HTML (HyperText Markup Language) adalah fondasi setiap halaman web. Ia mendeskripsikan **struktur** konten, bukan tampilannya.

## Struktur dasar

\`\`\`html
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <title>Halaman Pertamaku</title>
  </head>
  <body>
    <h1>Halo, dunia!</h1>
    <p>Ini paragraf pertamaku.</p>
  </body>
</html>
\`\`\`

## Tag yang wajib kamu kenal

- \`<h1>\` sampai \`<h6>\`: judul bertingkat.
- \`<p>\`: paragraf.
- \`<a href="...">\`: tautan.
- \`<img src="..." alt="...">\`: gambar.
- \`<ul>\`, \`<ol>\`, \`<li>\`: daftar.
- \`<div>\` dan \`<span>\`: wadah generik.

## Latihan

1. Buat file \`index.html\`.
2. Tambahkan judul, satu paragraf perkenalan, dan daftar hobi.
3. Buka file itu di browser.

Setelah menguasai HTML, lanjutkan ke CSS untuk mengatur tampilan.`,
  },
  {
    slug: "css-layout-flexbox-grid",
    title: "CSS Layout Modern dengan Flexbox & Grid",
    category: "pemrograman",
    difficulty: "beginner",
    estimated_minutes: 20,
    tags: ["css", "layout", "flexbox", "grid"],
    summary: "Buat layout responsif tanpa float. Pahami kapan memakai flexbox dan kapan grid.",
    content: `# CSS Layout Modern

## Flexbox: satu dimensi

Flexbox cocok untuk menyusun elemen dalam satu baris atau satu kolom.

\`\`\`css
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
\`\`\`

Properti kunci: \`justify-content\` (sumbu utama), \`align-items\` (sumbu silang), dan \`gap\`.

## Grid: dua dimensi

Grid cocok untuk tata letak baris dan kolom sekaligus.

\`\`\`css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.5rem;
}
\`\`\`

## Kapan pakai apa?

| Kebutuhan | Pilihan |
| --- | --- |
| Navbar, tombol + ikon | Flexbox |
| Galeri kartu, dashboard | Grid |
| Form berlabel | Grid |

## Tips responsif

Gunakan \`minmax()\` dan \`auto-fill\` agar jumlah kolom menyesuaikan lebar layar tanpa media query tambahan.`,
  },
  {
    slug: "javascript-async-await",
    title: "JavaScript Async/Await Tanpa Bingung",
    category: "pemrograman",
    difficulty: "intermediate",
    estimated_minutes: 25,
    tags: ["javascript", "async", "promise"],
    summary: "Pahami Promise, async, await, dan cara menangani error dengan benar.",
    content: `# Async/Await Tanpa Bingung

JavaScript berjalan satu utas, tetapi operasi seperti mengambil data dari server butuh waktu. Di sinilah **Promise** berperan.

## Promise singkat

\`\`\`js
fetch("/api/materi")
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
\`\`\`

## Versi async/await

\`\`\`js
async function ambilMateri() {
  try {
    const res = await fetch("/api/materi");
    if (!res.ok) throw new Error("Gagal mengambil data");
    return await res.json();
  } catch (error) {
    console.error("Terjadi kesalahan:", error);
  }
}
\`\`\`

## Aturan penting

1. \`await\` hanya boleh di dalam fungsi \`async\`.
2. Selalu tangani error dengan \`try/catch\`.
3. Untuk tugas paralel, gunakan \`Promise.all\`.

## Latihan

Ambil data dari dua endpoint sekaligus dan tampilkan hasilnya setelah keduanya selesai.`,
  },
  {
    slug: "react-dasar-komponen-state",
    title: "React Dasar: Komponen & State",
    category: "pemrograman",
    difficulty: "intermediate",
    estimated_minutes: 30,
    tags: ["react", "frontend", "javascript"],
    summary: "Bangun antarmuka dengan komponen, props, dan state menggunakan React.",
    content: `# React Dasar

React memecah UI menjadi **komponen** yang dapat dipakai ulang.

## Komponen dan props

\`\`\`tsx
function KartuMateri({ judul, kategori }: { judul: string; kategori: string }) {
  return (
    <article>
      <h3>{judul}</h3>
      <span>{kategori}</span>
    </article>
  );
}
\`\`\`

## State

State adalah data yang berubah dan memicu render ulang.

\`\`\`tsx
const [hitung, setHitung] = useState(0);

return <button onClick={() => setHitung(hitung + 1)}>Klik {hitung}</button>;
\`\`\`

## Alur berpikir

1. Tentukan data apa yang berubah.
2. Simpan di state.
3. Turunkan tampilan dari state tersebut.

Hindari menyimpan data yang bisa dihitung dari state lain.`,
  },
  {
    slug: "aljabar-linear-vektor-matriks",
    title: "Aljabar Linear: Vektor dan Matriks",
    category: "matematika",
    difficulty: "intermediate",
    estimated_minutes: 25,
    tags: ["aljabar", "matriks", "vektor"],
    summary: "Dasar vektor, operasi matriks, dan penerapannya di ilmu komputer.",
    content: `# Vektor dan Matriks

## Vektor

Vektor adalah kumpulan bilangan berurutan. Contoh vektor 3 dimensi: \`v = (2, -1, 4)\`.

Operasi dasar:
- Penjumlahan: jumlahkan komponen sejenis.
- Perkalian skalar: kalikan setiap komponen.
- **Dot product**: ukuran kedekatan arah dua vektor.

## Matriks

Matriks adalah susunan bilangan dalam baris dan kolom.

\`\`\`
A = [ 1  2 ]
    [ 3  4 ]
\`\`\`

Perkalian matriks \`A × B\` hanya valid jika jumlah kolom A sama dengan jumlah baris B.

## Kenapa penting?

Aljabar linear dipakai di grafik komputer, machine learning, dan sistem rekomendasi. Memahami bentuk matriks membantumu membaca dokumentasi library.`,
  },
  {
    slug: "kiat-menghafal-rumus-matematika",
    title: "Kiat Menghafal Rumus Matematika",
    category: "matematika",
    difficulty: "beginner",
    estimated_minutes: 12,
    tags: ["belajar", "rumus", "matematika"],
    summary: "Cara mengingat rumus lewat pemahaman pola, bukan hafalan buta.",
    content: `# Menghafal Rumus Tanpa Menyiksa

## 1. Pahami asal-usulnya

Rumus luas lingkaran \`πr²\` lebih mudah diingat jika kamu tahu ia berasal dari pendekatan persegi panjang hasil potongan lingkaran.

## 2. Kelompokkan berdasarkan pola

- Rumus luas: \`s²\`, \`p × l\`, \`½ × a × t\`.
- Rumus volume: luas alas × tinggi.

## 3. Latihan berjarak (spaced repetition)

Ulangi rumus pada hari ke-1, ke-3, ke-7, dan ke-14. Ini jauh lebih efektif daripada menghafal semalam.

## 4. Buat kartu soal

Di sisi depan tulis soal, di belakang tulis langkah penyelesaian. Uji dirimu, bukan sekadar membaca.`,
  },
  {
    slug: "english-tenses-10-menit",
    title: "English Tenses dalam 10 Menit",
    category: "bahasa-inggris",
    difficulty: "beginner",
    estimated_minutes: 10,
    tags: ["grammar", "tenses"],
    summary: "Ringkasan 8 tenses paling sering dipakai beserta contohnya.",
    content: `# English Tenses in 10 Minutes

## Present

- **Simple present**: I study every day.
- **Present continuous**: I am studying now.
- **Present perfect**: I have studied for two hours.

## Past

- **Simple past**: I studied yesterday.
- **Past continuous**: I was studying when you called.

## Future

- **Simple future**: I will study tonight.
- **Future perfect**: I will have finished by 9 PM.

## Trik mengingat

Tanyakan dua hal: **kapan** kejadiannya dan **apakah sudah selesai**. Dua pertanyaan ini biasanya langsung menunjukkan tense yang tepat.`,
  },
  {
    slug: "menulis-email-formal-bahasa-inggris",
    title: "Menulis Email Formal Bahasa Inggris",
    category: "bahasa-inggris",
    difficulty: "intermediate",
    estimated_minutes: 15,
    tags: ["writing", "email", "formal"],
    summary: "Struktur email formal yang sopan untuk akademik dan profesional.",
    content: `# Formal Email Writing

## Struktur

1. **Subject**: singkat dan spesifik.
2. **Greeting**: Dear Mr. Santoso,
3. **Opening**: I hope this email finds you well.
4. **Body**: tujuan + detail + permintaan.
5. **Closing**: Thank you for your time.
6. **Sign-off**: Best regards, Andi.

## Contoh

> Dear Ms. Lestari,
>
> I am writing to ask about the internship program in your department. Could you kindly share the application deadline?
>
> Thank you for your time.
>
> Best regards,
> Andi Pratama

## Hindari

- Singkatan seperti *u*, *pls*, *thx*.
- Kalimat terlalu panjang.
- Permintaan tanpa konteks.`,
  },
  {
    slug: "hukum-newton-penerapan",
    title: "Hukum Newton dan Penerapannya",
    category: "sains",
    difficulty: "beginner",
    estimated_minutes: 18,
    tags: ["fisika", "newton", "gerak"],
    summary: "Tiga hukum Newton dijelaskan dengan contoh sehari-hari.",
    content: `# Hukum Newton

## Hukum I — Inersia

Benda tetap diam atau bergerak lurus beraturan jika resultan gaya nol. Contoh: penumpang terdorong ke depan saat mobil mengerem mendadak.

## Hukum II — F = m × a

Percepatan sebanding dengan gaya dan berbanding terbalik dengan massa. Mendorong kursi kosong lebih mudah daripada kursi berisi orang.

## Hukum III — Aksi dan Reaksi

Setiap aksi menimbulkan reaksi sama besar berlawanan arah. Roket mendorong gas ke bawah, gas mendorong roket ke atas.

## Soal latihan

Sebuah benda 4 kg diberi gaya 12 N. Berapa percepatannya?
**Jawab:** a = F/m = 12/4 = 3 m/s².`,
  },
  {
    slug: "pengantar-kimia-organik",
    title: "Pengantar Kimia Organik",
    category: "sains",
    difficulty: "advanced",
    estimated_minutes: 35,
    tags: ["kimia", "organik", "karbon"],
    summary: "Ikatan karbon, gugus fungsi, dan dasar penamaan senyawa organik.",
    content: `# Kimia Organik

Kimia organik mempelajari senyawa berbasis **karbon**.

## Keunikan karbon

Karbon membentuk empat ikatan kovalen dan dapat berikatan dengan sesama karbon membentuk rantai atau cincin.

## Gugus fungsi utama

| Gugus | Struktur | Ciri |
| --- | --- | --- |
| Alkohol | –OH | polar, titik didih tinggi |
| Aldehid | –CHO | bau khas |
| Keton | –CO– | pelarut |
| Asam karboksilat | –COOH | asam lemah |
| Amina | –NH₂ | basa |

## Penamaan sederhana

Rantai terpanjang menentukan nama induk. Akhiran berubah sesuai gugus: \`-ana\` (alkana), \`-ena\` (alkena), \`-una\` (alkuna).

## Strategi belajar

Gambar struktur, jangan hanya membaca. Latih mengenali gugus fungsi pada molekul nyata seperti glukosa dan asam amino.`,
  },
  {
    slug: "prinsip-desain-hierarki-kontras",
    title: "Prinsip Desain Visual: Hierarki & Kontras",
    category: "desain-grafis",
    difficulty: "beginner",
    estimated_minutes: 15,
    tags: ["desain", "ui", "tipografi"],
    summary: "Buat tampilan mudah dibaca dengan hierarki, kontras, dan ruang kosong.",
    content: `# Hierarki & Kontras

## Hierarki

Mata perlu tahu apa yang harus dibaca lebih dulu. Gunakan ukuran, ketebalan, dan warna untuk membedakan tingkat kepentingan.

- Judul: paling besar dan tebal.
- Subjudul: sedang.
- Isi: nyaman dibaca.
- Keterangan: lebih kecil dan redup.

## Kontras

Kontras bukan hanya hitam-putih. Kontras ukuran, warna, dan bentuk membantu memisahkan elemen.

> Aturan praktis: jika semua terlihat penting, tidak ada yang penting.

## Ruang kosong

Jangan takut pada ruang kosong. Memberi napas pada elemen membuat tampilan terasa mahal dan mudah dipahami.

## Latihan

Ambil satu halaman situs favoritmu, lalu tandai elemen mana yang menarik perhatian pertama kali. Mengapa?`,
  },
  {
    slug: "memahami-laporan-keuangan",
    title: "Memahami Laporan Keuangan Sederhana",
    category: "ekonomi-bisnis",
    difficulty: "intermediate",
    estimated_minutes: 20,
    tags: ["akuntansi", "keuangan", "bisnis"],
    summary: "Baca neraca, laba rugi, dan arus kas tanpa latar belakang akuntansi.",
    content: `# Laporan Keuangan Sederhana

## Tiga laporan utama

1. **Laba rugi** — pendapatan dikurangi biaya selama satu periode.
2. **Neraca** — aset, utang, dan modal pada satu titik waktu.
3. **Arus kas** — uang masuk dan keluar secara nyata.

## Persamaan dasar

\`Aset = Utang + Modal\`

Jika persamaan ini tidak seimbang, ada kesalahan pencatatan.

## Istilah penting

- **Pendapatan**: uang dari penjualan.
- **Beban**: biaya operasional.
- **Laba bersih**: pendapatan − beban.
- **Kas**: uang yang benar-benar tersedia.

## Tips

Laba bukan berarti punya uang tunai. Bisnis bisa untung di atas kertas tetapi kesulitan kas. Selalu baca arus kas bersama laba rugi.`,
  },
  {
    slug: "teknik-belajar-pomodoro-active-recall",
    title: "Teknik Belajar Pomodoro & Active Recall",
    category: "pendidikan-umum",
    difficulty: "beginner",
    estimated_minutes: 8,
    tags: ["produktivitas", "belajar", "fokus"],
    summary: "Dua teknik sederhana yang terbukti membuat belajar lebih efektif.",
    content: `# Pomodoro & Active Recall

## Pomodoro

1. Pilih satu tugas.
2. Belajar fokus 25 menit.
3. Istirahat 5 menit.
4. Setelah 4 sesi, istirahat panjang 15–30 menit.

Tujuannya melatih fokus dan mencegah kelelahan.

## Active Recall

Daripada membaca ulang, tutup buku dan tuliskan apa yang kamu ingat. Proses mengingat inilah yang memperkuat memori.

Variasi:
- Buat pertanyaan dari materi.
- Jelaskan konsep dengan kata sendiri.
- Kerjakan kuis tanpa melihat catatan.

## Gabungkan

Gunakan Pomodoro untuk menjaga fokus, dan isi setiap sesi dengan active recall, bukan sekadar menyorot teks.`,
  },
];

const QUIZZES = [
  {
    slug: "kuis-dasar-html",
    title: "Kuis Dasar HTML",
    category: "pemrograman",
    difficulty: "beginner",
    timer_seconds: 300,
    description: "Uji pemahamanmu tentang struktur dan tag dasar HTML.",
    questions: [
      {
        type: "multiple_choice",
        prompt: "Tag mana yang digunakan untuk judul paling penting?",
        options: [
          { id: "a", text: "<h1>" },
          { id: "b", text: "<p>" },
          { id: "c", text: "<title>" },
          { id: "d", text: "<header>" },
        ],
        correct_answer: { optionId: "a" },
        explanation: "<h1> adalah heading tingkat pertama dan paling penting secara semantik.",
      },
      {
        type: "multiple_choice",
        prompt: "Atribut apa yang wajib ada pada tag <img> untuk aksesibilitas?",
        options: [
          { id: "a", text: "src" },
          { id: "b", text: "alt" },
          { id: "c", text: "width" },
          { id: "d", text: "class" },
        ],
        correct_answer: { optionId: "b" },
        explanation: "Atribut alt menjelaskan gambar untuk pembaca layar dan saat gambar gagal dimuat.",
      },
      {
        type: "true_false",
        prompt: "HTML menentukan tampilan visual halaman web.",
        correct_answer: { value: false },
        explanation: "HTML mengatur struktur dan makna konten; tampilan diatur oleh CSS.",
      },
      {
        type: "multiple_choice",
        prompt: "Elemen mana yang membuat daftar berurutan (bernomor)?",
        options: [
          { id: "a", text: "<ul>" },
          { id: "b", text: "<ol>" },
          { id: "c", text: "<li>" },
          { id: "d", text: "<dl>" },
        ],
        correct_answer: { optionId: "b" },
        explanation: "<ol> adalah ordered list, sedangkan <ul> adalah unordered list.",
      },
      {
        type: "short_answer",
        prompt: "Deklarasi apa yang ditulis di baris pertama dokumen HTML?",
        correct_answer: { accepted: ["<!doctype html>", "<!DOCTYPE html>"] },
        explanation: "Deklarasi <!DOCTYPE html> memberi tahu browser bahwa dokumen memakai HTML5.",
      },
    ],
  },
  {
    slug: "kuis-javascript-async",
    title: "Kuis JavaScript Async",
    category: "pemrograman",
    difficulty: "intermediate",
    timer_seconds: 240,
    description: "Cek pemahamanmu soal Promise, async, dan await.",
    questions: [
      {
        type: "multiple_choice",
        prompt: "Kata kunci apa yang menandai sebuah fungsi sebagai asynchronous?",
        options: [
          { id: "a", text: "await" },
          { id: "b", text: "async" },
          { id: "c", text: "promise" },
          { id: "d", text: "yield" },
        ],
        correct_answer: { optionId: "b" },
        explanation: "Fungsi async selalu mengembalikan Promise.",
      },
      {
        type: "true_false",
        prompt: "await dapat digunakan di luar fungsi async pada kode biasa.",
        correct_answer: { value: false },
        explanation: "await hanya valid di dalam fungsi async (kecuali top-level await pada modul).",
      },
      {
        type: "multiple_choice",
        prompt: "Apa yang dikembalikan oleh async function?",
        options: [
          { id: "a", text: "Nilai langsung" },
          { id: "b", text: "Promise" },
          { id: "c", text: "Callback" },
          { id: "d", text: "Event" },
        ],
        correct_answer: { optionId: "b" },
        explanation: "Nilai yang dikembalikan dibungkus otomatis menjadi Promise.",
      },
      {
        type: "short_answer",
        prompt: "Method Promise untuk menunggu banyak promise sekaligus secara paralel?",
        correct_answer: { accepted: ["promise.all", "Promise.all"] },
        explanation: "Promise.all menjalankan banyak promise paralel dan menunggu semuanya selesai.",
      },
    ],
  },
];

const GROUPS = [
  {
    slug: "web-developer-beginners",
    name: "Web Developer Beginners",
    category: "pemrograman",
    owner: "andi",
    visibility: "public",
    description:
      "Tempat belajar HTML, CSS, dan JavaScript bareng. Saling review kode dan berbagi sumber belajar.",
    members: ["andi", "rina_mentor", "admin"],
  },
  {
    slug: "matematika-santai",
    name: "Matematika Santai",
    category: "matematika",
    owner: "rina_mentor",
    visibility: "public",
    description:
      "Diskusi PR matematika dan persiapan ujian. Tidak ada pertanyaan yang terlalu dasar di sini.",
    members: ["rina_mentor", "andi"],
  },
  {
    slug: "belajar-toefl-bareng",
    name: "Belajar TOEFL Bareng",
    category: "bahasa-inggris",
    owner: "rina_mentor",
    visibility: "private",
    description:
      "Kelompok privat untuk latihan TOEFL mingguan. Bergabung lewat persetujuan admin kelompok.",
    members: ["rina_mentor"],
  },
];

const THREADS = [
  {
    slugKey: "async-await",
    title: "Bagaimana cara memahami async dan await dalam JavaScript?",
    body:
      "Saya sudah paham callback, tapi masih bingung kapan harus memakai async/await. Apakah selalu lebih baik daripada .then()?\n\nMohon penjelasan dengan contoh sederhana.",
    author: "andi",
    category: "pemrograman",
    answers: [
      {
        author: "rina_mentor",
        body:
          "async/await bukan pengganti total .then(), tapi membuat alur kode lebih mudah dibaca.\n\nKuncinya:\n1. async menandai fungsi yang mengembalikan Promise.\n2. await menunggu Promise selesai tanpa memblokir thread.\n3. Gunakan try/catch untuk menangani error.\n\nKalau hanya merangkai satu operasi, .then() masih oke. Untuk beberapa langkah berurutan, async/await jauh lebih rapi.",
        is_best: true,
      },
    ],
  },
  {
    slugKey: "hafalan-rumus",
    title: "Tips menghafal rumus matematika tanpa cepat lupa?",
    body:
      "Saya sering lupa rumus seminggu setelah ujian. Ada metode yang terbukti efektif?",
    author: "andi",
    category: "matematika",
    answers: [
      {
        author: "rina_mentor",
        body:
          "Coba gabungkan active recall dan spaced repetition. Buat kartu soal, uji dirimu di hari ke-1, 3, 7, dan 14. Fokus pada memahami asal rumus, bukan sekadar membacanya berulang.",
        is_best: true,
      },
    ],
  },
  {
    slugKey: "belajar-css",
    title: "Flexbox atau Grid untuk membuat dashboard?",
    body:
      "Saya sedang membuat dashboard dengan sidebar dan kartu statistik. Sebaiknya pakai Flexbox atau Grid?",
    author: "rina_mentor",
    category: "pemrograman",
    answers: [
      {
        author: "andi",
        body:
          "Bisa kombinasi: Grid untuk kerangka utama (sidebar + konten), Flexbox untuk isi kartu dan navbar. Jangan memaksakan satu teknik untuk semua bagian.",
        is_best: true,
      },
    ],
  },
];

async function main() {
  console.log("Seeding StudyHub...");

  // 1. Kategori
  const categories = check(
    await supabase
      .from("categories")
      .upsert(CATEGORIES, { onConflict: "slug" })
      .select("*"),
    "categories",
  );
  const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c.id]));
  console.log(`  kategori: ${categories.length}`);

  // 2. Badge
  check(
    await supabase.from("badges").upsert(BADGES, { onConflict: "code" }).select("id"),
    "badges",
  );
  console.log(`  badge: ${BADGES.length}`);

  // 3. User demo
  const existing = check(
    await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    "listUsers",
  );
  const byEmail = new Map(existing.users.map((u) => [u.email, u]));

  const userIds = {};
  for (const user of DEMO_USERS) {
    let account = byEmail.get(user.email);
    if (!account) {
      const created = check(
        await supabase.auth.admin.createUser({
          email: user.email,
          password: DEMO_PASSWORD,
          email_confirm: true,
          user_metadata: { username: user.username, full_name: user.full_name },
        }),
        `createUser ${user.email}`,
      );
      account = created.user;
      console.log(`  user dibuat: ${user.email}`);
    }
    userIds[user.username] = account.id;

    check(
      await supabase
        .from("profiles")
        .update({
          full_name: user.full_name,
          role: user.role,
          education_level: user.education_level,
          interests: user.interests,
          bio: user.bio,
          onboarding_completed: true,
        })
        .eq("id", account.id),
      `profile ${user.username}`,
    );
  }

  // 4. Materi
  const materialRows = MATERIALS.map((m) => ({
    slug: m.slug,
    title: m.title,
    category_id: categoryBySlug[m.category] ?? null,
    summary: m.summary,
    content: m.content,
    difficulty: m.difficulty,
    estimated_minutes: m.estimated_minutes,
    tags: m.tags,
    status: "published",
    is_official: true,
    author_id: null,
    published_at: new Date().toISOString(),
  }));
  const materials = check(
    await supabase
      .from("materials")
      .upsert(materialRows, { onConflict: "slug" })
      .select("*"),
    "materials",
  );
  const materialBySlug = Object.fromEntries(materials.map((m) => [m.slug, m.id]));
  console.log(`  materi: ${materials.length}`);

  // 5. Kuis
  for (const quiz of QUIZZES) {
    const quizRow = check(
      await supabase
        .from("quizzes")
        .upsert(
          {
            slug: quiz.slug,
            title: quiz.title,
            description: quiz.description,
            category_id: categoryBySlug[quiz.category] ?? null,
            difficulty: quiz.difficulty,
            timer_seconds: quiz.timer_seconds,
            is_published: true,
            author_id: userIds.rina_mentor,
          },
          { onConflict: "slug" },
        )
        .select("*")
        .single(),
      `quiz ${quiz.slug}`,
    );

    check(
      await supabase.from("quiz_questions").delete().eq("quiz_id", quizRow.id),
      `hapus soal ${quiz.slug}`,
    );
    check(
      await supabase.from("quiz_questions").insert(
        quiz.questions.map((q, index) => ({
          quiz_id: quizRow.id,
          type: q.type,
          prompt: q.prompt,
          options: q.options ?? [],
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          points: 1,
          order_index: index + 1,
        })),
      ),
      `soal ${quiz.slug}`,
    );
  }
  console.log(`  kuis: ${QUIZZES.length}`);

  // 6. Grup + anggota
  for (const group of GROUPS) {
    const groupRow = check(
      await supabase
        .from("study_groups")
        .upsert(
          {
            slug: group.slug,
            name: group.name,
            description: group.description,
            category_id: categoryBySlug[group.category] ?? null,
            owner_id: userIds[group.owner],
            visibility: group.visibility,
          },
          { onConflict: "slug" },
        )
        .select("*")
        .single(),
      `group ${group.slug}`,
    );

    for (const member of group.members) {
      const isOwner = member === group.owner;
      check(
        await supabase.from("group_members").upsert(
          {
            group_id: groupRow.id,
            user_id: userIds[member],
            role: isOwner ? "owner" : "member",
            status: "active",
          },
          { onConflict: "group_id,user_id" },
        ),
        `member ${member} @ ${group.slug}`,
      );
    }
  }
  console.log(`  grup: ${GROUPS.length}`);

  // 7. Thread forum
  for (const thread of THREADS) {
    const { data: existingThread } = await supabase
      .from("forum_threads")
      .select("id")
      .eq("title", thread.title)
      .maybeSingle();

    if (existingThread) continue;

    const threadRow = check(
      await supabase
        .from("forum_threads")
        .insert({
          author_id: userIds[thread.author],
          category_id: categoryBySlug[thread.category] ?? null,
          title: thread.title,
          body: thread.body,
          is_solved: true,
        })
        .select("*")
        .single(),
      `thread ${thread.slugKey}`,
    );

    let bestAnswerId = null;
    for (const answer of thread.answers) {
      const answerRow = check(
        await supabase
          .from("forum_answers")
          .insert({
            thread_id: threadRow.id,
            author_id: userIds[answer.author],
            body: answer.body,
            is_best: Boolean(answer.is_best),
          })
          .select("*")
          .single(),
        `answer ${thread.slugKey}`,
      );
      if (answer.is_best) bestAnswerId = answerRow.id;
    }

    if (bestAnswerId) {
      check(
        await supabase
          .from("forum_threads")
          .update({ best_answer_id: bestAnswerId })
          .eq("id", threadRow.id),
        `best answer ${thread.slugKey}`,
      );
    }
  }
  console.log(`  thread forum: ${THREADS.length}`);

  // 8. Aktivitas belajar demo (untuk dashboard, streak, leaderboard)
  if (userIds.andi) {
    check(
      await supabase
        .from("learning_events")
        .delete()
        .eq("user_id", userIds.andi)
        .filter("metadata->>seeded", "eq", "true"),
      "hapus event andi",
    );
  }
  if (userIds.rina_mentor) {
    check(
      await supabase
        .from("learning_events")
        .delete()
        .eq("user_id", userIds.rina_mentor)
        .filter("metadata->>seeded", "eq", "true"),
      "hapus event rina",
    );
  }

  const day = 24 * 60 * 60 * 1000;
  const at = (daysAgo, hour = 19) => {
    const d = new Date(Date.now() - daysAgo * day);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  const sampleMaterials = ["dasar-html-untuk-pemula", "css-layout-flexbox-grid", "javascript-async-await"];

  const events = [];
  const plan = [
    { daysAgo: 6, type: "material_completed", points: 10, material: sampleMaterials[0] },
    { daysAgo: 5, type: "material_completed", points: 10, material: sampleMaterials[1] },
    { daysAgo: 5, type: "answer_posted", points: 5, material: null },
    { daysAgo: 4, type: "quiz_completed", points: 20, material: null },
    { daysAgo: 3, type: "material_completed", points: 10, material: sampleMaterials[2] },
    { daysAgo: 3, type: "quiz_completed", points: 20, material: null },
    { daysAgo: 3, type: "quiz_perfect", points: 30, material: null },
    { daysAgo: 2, type: "material_completed", points: 10, material: sampleMaterials[0] },
    { daysAgo: 1, type: "answer_posted", points: 5, material: null },
    { daysAgo: 1, type: "material_completed", points: 10, material: sampleMaterials[1] },
    { daysAgo: 0, type: "material_completed", points: 10, material: sampleMaterials[2] },
  ];

  for (const item of plan) {
    events.push({
      user_id: userIds.andi,
      type: item.type,
      entity_type: item.material ? "material" : item.type === "quiz_completed" ? "quiz" : "forum",
      entity_id: item.material ? materialBySlug[item.material] : null,
      points: item.points,
      metadata: { seeded: "true" },
      created_at: at(item.daysAgo),
    });
  }

  events.push(
    {
      user_id: userIds.rina_mentor,
      type: "material_published",
      points: 15,
      metadata: { seeded: "true" },
      created_at: at(5),
    },
    {
      user_id: userIds.rina_mentor,
      type: "answer_posted",
      points: 5,
      metadata: { seeded: "true" },
      created_at: at(4),
    },
    {
      user_id: userIds.rina_mentor,
      type: "answer_posted",
      points: 5,
      metadata: { seeded: "true" },
      created_at: at(2),
    },
  );

  check(await supabase.from("learning_events").insert(events), "learning_events");
  console.log(`  aktivitas belajar: ${events.length}`);

  // 9. Notifikasi untuk Andi
  check(
    await supabase.from("notifications").delete().in("user_id", [userIds.andi, userIds.rina_mentor].filter(Boolean)),
    "hapus notifikasi demo",
  );
  check(
    await supabase.from("notifications").insert([
      {
        user_id: userIds.andi,
        type: "answer",
        title: "Jawaban baru di pertanyaanmu",
        body: "Rina Kartika menjawab pertanyaanmu tentang async/await.",
        link: "/forum",
      },
      {
        user_id: userIds.andi,
        type: "group",
        title: "Kamu bergabung ke Web Developer Beginners",
        body: "Mulai diskusi pertamamu di kelompok belajar.",
        link: "/groups",
      },
      {
        user_id: userIds.andi,
        type: "quiz",
        title: "Kuis baru tersedia",
        body: "Kuis JavaScript Async sudah bisa dikerjakan.",
        link: "/quiz",
      },
    ]),
    "notifications",
  );
  console.log("  notifikasi: 3");

  console.log("\nSelesai. Akun demo (password sama untuk semua):");
  console.log(`  andi@studyhub.demo       / ${DEMO_PASSWORD}`);
  console.log(`  rina@studyhub.demo       / ${DEMO_PASSWORD}`);
  console.log(`  admin@studyhub.demo      / ${DEMO_PASSWORD}`);
}

main().catch((error) => {
  console.error("\nSeed gagal:", error.message);
  process.exit(1);
});
