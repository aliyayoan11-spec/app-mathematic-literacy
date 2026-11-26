// Mengubah teks konten (dari data/*.json) menjadi HTML yang aman.
// Penanda di dalam baris:
//   {3/10}      → pecahan bertingkat (komponen pecahan)
//   ==4==       → sorotan angka/hasil yang baru muncul
//   **kata**    → huruf tebal
//   *kata*      → huruf miring
// Tanda kurung kurawal tanpa garis miring, mis. S = {A, G}, tetap tampil apa adanya.
// Susunan teks (untuk teks panjang seperti soal tes):
//   baris kosong      → paragraf baru
//   baris baru biasa  → pindah baris di paragraf yang sama (teks asli tidak diubah)
//   baris "- ..."     → butir daftar
import { esc } from '../dom.js';
import { pecahanHTML } from './fraction.js';

const POLA = /\{([^{}/]+)\/([^{}]+)\}|==(.+?)==|\*\*(.+?)\*\*|\*([^*\n]+?)\*/g;

export function teksBarisHTML(teks) {
  const s = String(teks ?? '');
  let hasil = '';
  let posisi = 0;
  for (const m of s.matchAll(POLA)) {
    hasil += esc(s.slice(posisi, m.index));
    if (m[1] !== undefined) hasil += pecahanHTML(m[1], m[2]);
    else if (m[3] !== undefined) hasil += `<mark class="sorot">${teksBarisHTML(m[3])}</mark>`;
    else if (m[4] !== undefined) hasil += `<strong>${teksBarisHTML(m[4])}</strong>`;
    else hasil += `<em>${teksBarisHTML(m[5])}</em>`;
    posisi = m.index + m[0].length;
  }
  return hasil + esc(s.slice(posisi));
}

const BUTIR = /^\s*-\s+/;

// Satu blok (di antara baris kosong): baris "- " menjadi daftar, baris lain menjadi paragraf.
function blokHTML(blok) {
  const baris = blok.split('\n').map((b) => b.trimEnd()).filter((b) => b.trim());
  let html = '';
  let paragraf = [];
  let butir = [];
  const tutupParagraf = () => {
    if (paragraf.length) html += `<p>${paragraf.map(teksBarisHTML).join('<br>')}</p>`;
    paragraf = [];
  };
  const tutupDaftar = () => {
    if (butir.length) html += `<ul class="teks-list">${butir.map((b) => `<li>${teksBarisHTML(b)}</li>`).join('')}</ul>`;
    butir = [];
  };
  for (const b of baris) {
    if (BUTIR.test(b)) {
      tutupParagraf();
      butir.push(b.replace(BUTIR, ''));
    } else {
      tutupDaftar();
      paragraf.push(b);
    }
  }
  tutupParagraf();
  tutupDaftar();
  return html;
}

// teks boleh string atau array string. Setiap string boleh berisi baris kosong (paragraf baru).
export function teksHTML(teks) {
  if (teks == null) return '';
  const daftar = Array.isArray(teks) ? teks : [teks];
  return daftar
    .flatMap((t) => String(t).split(/\n\s*\n/))
    .map(blokHTML)
    .join('');
}
