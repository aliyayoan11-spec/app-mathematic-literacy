// Daftar hint bertingkat (level 1 arah → 2 strategi → 3 contoh serupa).
// Hint TIDAK PERNAH memuat jawaban akhir (aturan 7 CLAUDE.md); isinya diambil dari data/*.json.
import { teksBarisHTML } from './teks.js';

export const LEVEL_HINT = 3;

// hint: array teks hint tahap ini; terbuka: banyak level yang sudah dibuka (0–3).
export function daftarHintHTML(hint, terbuka) {
  return (hint ?? [])
    .slice(0, terbuka)
    .map((h, i) => `<li class="hint-item"><span class="hint-label">Hint ${i + 1}</span> ${teksBarisHTML(h)}</li>`)
    .join('');
}

export function labelTombolHint(terbuka, total = LEVEL_HINT) {
  if (terbuka >= total) return 'Hint habis';
  return terbuka === 0 ? 'Hint' : `Hint ${terbuka + 1}`;
}
