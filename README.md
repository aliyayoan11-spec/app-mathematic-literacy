# PeluangKu — Media Pembelajaran Digital Berbasis Teori Beban Kognitif

Aplikasi web (mobile-first, bisa dibuka di smartphone dan browser laptop) untuk membantu siswa SMP kelas 8 mempelajari materi **Peluang** sehingga kemampuan **literasi matematis** meningkat. Desain aplikasi berpijak pada **Teori Beban Kognitif (Cognitive Load Theory/CLT)**: mengurangi *extraneous load*, mengelola *intrinsic load*, dan mendorong *germane load*.

- **Pengembang:** Aliya Yoan Ramadhani (NIM 2225250209) — Pendidikan Matematika, FKIP Universitas Sultan Ageng Tirtayasa
- **Dosen Pengampu:** Dr. Aan Hendrayana, S.Si., M.Pd.
- **Model pengembangan:** ADDIE
- **Materi:** Peluang, Kelas 8 Semester 2

## Daftar dokumen perencanaan

| File | Isi |
|---|---|
| `CLAUDE.md` | Panduan kerja untuk Claude Code / AI saat ngoding: aturan, struktur, konvensi |
| `PRD.md` | Product Requirements Document: masalah, tujuan, pengguna, fitur, kriteria berhasil |
| `DESAIN.md` | Prinsip desain CLT, alur pengguna, rancangan layar, gaya visual |
| `ARSITEKTUR.md` | Teknologi, struktur folder, model data, penyimpanan, deploy |
| `KONTEN.md` | Rancangan materi per modul, contoh soal bertahap, hint bertingkat |
| `EVALUASI.md` | Instrumen pretest–posttest, rubrik, cara uji efektivitas (N-gain) |
| `TASKS.md` | Urutan pekerjaan coding per tahap (checklist) |

## Status

Tahap **Development** (ADDIE).

- Kerangka aplikasi (Tahap 0–1) dan mesin materi (Tahap 2) sudah dibuat: layar Masuk, Peta Modul, dan layar langkah materi.
- **Pretest dan posttest** sudah ada: 4 soal uraian dari Tabel 2, jawaban tersimpan otomatis, tanpa hint, umpan balik, atau chatbot.
- **Aturan akses asli aktif**: pretest wajib dulu, modul terbuka berurutan, posttest setelah semua modul selesai.
- **Layar latihan lengkap** (Tahap 3): kolom jawaban per tahap, tombol Cek dengan umpan balik, hint 3 level (jawaban akhir tidak pernah dibuka), pembahasan setelah 3× salah, dan cek ulang.
- **8 latihan** tersebar di Modul 0–5, disusun dari kesulitan hasil uji coba soal.
- **Panel Tanya Pembimbing** (chatbot RMT) tampil di semua latihan. Backend `/api/chat` memakai tahapan RMT versi dosen; integrasi DeepSeek sudah tersambung (key diterima, galat saldo habis ditampilkan sebagai pesan ramah).
- **Uji percakapan langsung dengan DeepSeek menunggu saldo diisi.** Sampai saat itu, balasan chatbot baru diuji dengan DeepSeek tiruan.

Detail per tugas ada di `TASKS.md`.
