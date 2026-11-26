// Kirim percakapan ke backend /api/chat (bukan langsung ke DeepSeek).
// Yang dikirim HANYA isi percakapan + teks soal/pertanyaan latihan (CLAUDE.md bagian 5):
// tanpa kode siswa, kelas, progres, jawaban tes, atau kunci jawaban.

const URL_CHAT = 'api/chat';
const BATAS_WAKTU_MS = 30000;
const BATAS_PESAN = 20; // sama dengan batas di api/_lib/validasi.js

const GALAT_KLIEN = 'Pembimbing tidak bisa dihubungi. Periksa internet, lalu coba lagi. Sambil menunggu, kamu tetap bisa memakai tombol Hint.';

// pesan: [{ peran: 'siswa' | 'pembimbing', isi }], konteks: { soal, pertanyaan }
// Mengembalikan { ok: true, balasan } atau { ok: false, galat, kode }.
export async function tanyaPembimbing(pesan, konteks) {
  const pengendali = new AbortController();
  const waktu = setTimeout(() => pengendali.abort(), BATAS_WAKTU_MS);
  try {
    const res = await fetch(URL_CHAT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pesan: pesan.slice(-BATAS_PESAN), konteks }),
      signal: pengendali.signal,
    });
    const data = await res.json().catch(() => null);
    if (res.ok && typeof data?.balasan === 'string') return { ok: true, balasan: data.balasan };
    // Pesan galat dari backend sudah ramah untuk siswa (api/_lib/galat.js).
    if (data?.galat) return { ok: false, galat: data.galat, kode: data.kode };
    return { ok: false, galat: GALAT_KLIEN, kode: 'TIDAK_TERHUBUNG_KLIEN' };
  } catch {
    return { ok: false, galat: GALAT_KLIEN, kode: 'TIDAK_TERHUBUNG_KLIEN' };
  } finally {
    clearTimeout(waktu);
  }
}
