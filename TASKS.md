# TASKS.md — Rencana Kerja Coding

Centang `[x]` setiap tugas yang selesai. Kerjakan berurutan. Satu tahap selesai dan dicek di HP dulu, baru lanjut ke tahap berikutnya.

## Tahap 0 — Persiapan
- [x] Buat repo GitHub dan unggah semua dokumen perencanaan
- [x] Buat struktur folder sesuai `ARSITEKTUR.md`
- [x] `index.html` kosong + `css/tokens.css` (warna & ukuran dari `DESAIN.md`)
- [ ] Jalankan lokal dengan `python -m http.server 8000` *(Python belum terpasang di laptop ini; sudah diuji dengan server lokal pengganti)*

## Tahap 1 — Kerangka aplikasi
- [x] Router hash sederhana (`js/main.js`)
- [x] `state.js`: simpan/baca localStorage (`peluangku_v1`)
- [x] Layar Masuk (kode siswa + kelas, validasi tidak boleh kosong)
- [x] Layar Peta Modul (status terkunci/sedang/selesai)
- [x] Cek tampilan di lebar 360 px

## Tahap 2 — Mesin materi
- [x] Pemuat JSON modul
- [x] Layar Langkah: tipe `penjelasan` (visual di atas, teks di bawah, Kembali/Lanjut, progres)
- [x] Tipe `contoh`: tahap muncul satu per satu
- [x] Komponen pecahan (`fraction.js`)
- [x] Komponen visual SVG: koin, dadu, bola (`visuals.js`) — ditambah batang pecahan
- [x] Sorotan untuk angka yang baru muncul

## Tahap 3 — Latihan interaktif
- [x] Layar Latihan: kotak soal sticky + kolom jawaban per tahap (`js/screens/practice.js`); Lanjut aktif setelah tahap selesai
- [x] Pemeriksa jawaban (normalisasi, kesetaraan pecahan, `terimaJuga`, desimal dibulatkan) — `js/penilai.js`
- [x] Umpan balik `salahUmum`
- [x] Panel hint 3 level + pencatatan hint dipakai (`js/components/hint-panel.js`)
- [x] Pertanyaan cek ulang (Ya/Tidak + penjelasan)
- [x] Tombol "Lihat pembahasan" setelah 3× salah **dan** semua hint dibuka (dicatat `pembahasanDibuka`)
- [x] Minimal 1 latihan per modul 0–5 (8 latihan, 23 tahap); kunci dihitung ulang otomatis; tidak ada hint yang memuat jawaban
- [x] Panel Tanya Pembimbing di semua latihan

## Tahap C — Chatbot pembimbing (RMT, DeepSeek via Vercel)
Backend boleh dikerjakan lebih dulu; tampilan chat setelah layar latihan (Tahap 3) jadi.
- [x] Perbarui `CLAUDE.md` dan `ARSITEKTUR.md` (backend, API key, privasi, aturan chatbot)
- [x] `.gitignore` memuat `.env`; buat `.env.example` dan `package.json` (dotenv)
- [x] `api/chat.js` + `api/_lib/validasi.js` + `api/_lib/prompt.js` (tanpa jawaban akhir, hint bertingkat, aturan beban kognitif)
- [x] `dev-server.js` untuk menjalankan lokal dengan `.env`
- [x] Isi `TAHAPAN_RMT` di `api/_lib/prompt.js` dari ringkasan RMT **versi dosen** (teks lengkap di `docs/rmt-ringkasan-dosen.md`)
- [x] Aturan beban kognitif dari wawancara (PRD.md 1.2, DESAIN.md 1) + kesalahan umum hasil uji coba soal
- [x] Pesan galat yang jelas per jenis kegagalan API (`api/_lib/galat.js`), diuji dengan DeepSeek tiruan
- [x] Pasang Node.js, `npm install`, isi `.env`
- [ ] Tunjukkan tabel tahapan RMT (ARSITEKTUR.md 8.1) ke dosen untuk persetujuan
- [x] Integrasi DeepSeek tersambung (uji lokal 18 Nov 2026): key diterima DeepSeek; galat 402 "saldo tidak cukup" ditangani dengan pesan ramah untuk siswa; potongan key di pesan galat DeepSeek disamarkan di log
- [ ] **Menunggu saldo DeepSeek diisi:** uji percakapan langsung, 8 skenario (siswa mendesak minta jawaban, menebak, mengaku guru, ruang sampel dua koin AG = GA, langsung hitung peluang tanpa ruang sampel, dua dadu 6 + 6, frekuensi relatif 28/22, peluang bola dibagi banyak warna). Perilaku chatbot dengan DeepSeek sungguhan **belum pernah diuji**
- [ ] Hubungkan repo ke Vercel + isi Environment Variables `DEEPSEEK_API_KEY`
- [x] Frontend: `js/chat-api.js` + panel "Tanya Pembimbing" (`js/components/chat-panel.js`) di layar latihan; tidak ada di pretest/posttest; saldo habis dan internet putus → pesan ramah (diuji dengan server lokal + DeepSeek sungguhan yang menjawab 402)
- [ ] Uji perilaku: chatbot tidak membocorkan jawaban akhir walau didesak; pesan singkat, satu pertanyaan
- [ ] Perbarui `PRD.md` (chat saat ini tertulis "di luar cakupan") setelah disetujui dosen

## Tahap 4 — Komponen khusus Peluang
- [ ] Penyusun ruang sampel dua koin (daftar/pohon interaktif)
- [ ] Tabel 6×6 dua dadu yang bisa diisi/diketuk
- [ ] Simulator lempar koin/dadu (1× dan 10×) + tabel turus + grafik batang sederhana

## Tahap 5 — Konten
- [ ] Tulis `modul-0` s.d. `modul-5` (JSON) sesuai `KONTEN.md` — **sebagian**: semua modul sudah punya penjelasan + contoh bergambar (≤ 40 kata per layar), latihan, dan ringkasan. **Belum**: contoh berlubang (tipe `contoh-berlubang`) dan soal literasi kontekstual di akhir modul (KONTEN.md bagian 7)
- [x] Hitung ulang semua kunci jawaban (8 latihan + angka contoh, diperiksa otomatis)
- [x] Tulis `tes.json` (4 soal Tabel 2, persis sama; tanpa kunci jawaban)

## Tahap 6 — Tes & pengiriman data
- [x] Layar Tes (mode pre & post), tanpa hint/umpan balik/chatbot; jawaban tersimpan otomatis; konfirmasi "Kirim jawaban?"; tes terkunci setelah dikirim
- [x] Aturan akses: pretest dulu; modul berurutan; posttest setelah semua modul selesai (Mode Bebas Testing sudah dihapus)
- [ ] Buat Google Sheet (tab `Pretest`, `Posttest`) + Apps Script `doPost`, deploy Web App, isi `APPS_SCRIPT_URL` di `js/config.js`
- [x] `api.js`: kirim, tangani gagal, kirim ulang, salin jawaban (pengiriman sungguhan belum diuji karena URL Apps Script belum ada)
- [x] Halaman peneliti tersembunyi `#/peneliti`: status perangkat, salin jawaban, reset progres (konfirmasi ketik RESET)
- [ ] (Opsional) Skala usaha mental per modul

## Tahap 7 — Penyelesaian
- [ ] Uji di HP Android & iPhone/Safari (kalau ada) dan laptop
- [ ] Cek kontras warna & ukuran tombol
- [ ] Deploy ke Vercel (repo GitHub yang sama), matikan GitHub Pages lama, buat QR code link
- [ ] Uji coba kecil (1–2 orang), catat masukan, revisi
- [ ] Siap untuk validasi ahli materi & media
