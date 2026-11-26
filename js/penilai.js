// Pemeriksa jawaban latihan (ARSITEKTUR.md bagian 3.2).
// - Normalisasi: huruf kecil, spasi dibuang, koma desimal → titik,
//   awalan seperti "P =", "n(S) =", "Fh =" dibuang.
// - Pecahan dianggap benar jika NILAINYA sama dengan kunci (6/8 = 3/4 = 0,75),
//   kecuali tahap meminta "bentukSederhana": true.
// - Desimal yang dibulatkan (min. 2 angka di belakang koma) diterima jika selisihnya < 0,005 (1/3 ≈ 0,33).
// - Jika cocok dengan `salahUmum`, kembalikan pesan khususnya.
// Dipakai HANYA untuk latihan, tidak untuk pretest/posttest.

export function normalisasi(teks) {
  return String(teks ?? '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/^(p\([^)]*\)|n\([^)]*\)|fh|fr|p|n)=/, '')
    .replace(/\.$/, '');
}

// Nilai angka dari teks yang sudah dinormalisasi: "4", "0.75", "3/4", "75%". Selain itu null.
export function nilaiAngka(n) {
  let m = n.match(/^-?\d+(\.\d+)?$/);
  if (m) return Number(n);
  m = n.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
  m = n.match(/^(\d+(?:\.\d+)?)%$/);
  if (m) return Number(m[1]) / 100;
  return null;
}

const SAMA = (a, b) => Math.abs(a - b) < 1e-9;

function samaNilai(n, kunci, bolehBulat) {
  const v = nilaiAngka(n);
  const k = nilaiAngka(kunci);
  if (v === null || k === null) return false;
  if (SAMA(v, k)) return true;
  // pembulatan desimal, mis. 0.33 untuk 1/3
  const desimal = n.match(/^\d+\.(\d+)$/);
  return bolehBulat && Boolean(desimal) && desimal[1].length >= 2 && Math.abs(v - k) < 0.005;
}

// Mengembalikan { status: 'kosong' | 'benar' | 'salah', pesanKhusus? }.
export function periksaJawaban(masukan, tahap) {
  const n = normalisasi(masukan);
  if (!n) return { status: 'kosong' };

  const kunci = [tahap.jawaban, ...(tahap.terimaJuga ?? [])].map(normalisasi);
  if (kunci.includes(n)) return { status: 'benar' };
  if (!tahap.bentukSederhana && samaNilai(n, kunci[0], true)) return { status: 'benar' };

  for (const [salah, pesan] of Object.entries(tahap.salahUmum ?? {})) {
    const s = normalisasi(salah);
    if (s === n || samaNilai(n, s, false)) return { status: 'salah', pesanKhusus: pesan };
  }
  return { status: 'salah' };
}
