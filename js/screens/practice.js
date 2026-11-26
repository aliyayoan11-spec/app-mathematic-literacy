// Penyaji langkah bertipe "latihan" (dipakai oleh layar langkah, step.js).
// Versi dasar: kotak soal yang menempel (sticky, bisa dilipat), pertanyaan tahap satu per satu,
// dan panel "Tanya Pembimbing".
// BELUM ADA (Tahap 3 di TASKS.md): kolom jawaban, tombol Cek, umpan balik salahUmum,
// hint 3 level, cek ulang, dan pembahasan.
// Ke chatbot hanya dikirim teks soal + pertanyaan tahap; kunci jawaban tidak pernah dikirim.
import { teksHTML, teksBarisHTML } from '../components/teks.js';
import { visualHTML } from '../components/visuals.js';
import { chatPanelHTML, pasangChatPanel } from '../components/chat-panel.js';

export function latihan(l, { mundur }) {
  const tahap = l.tahap ?? [];
  const total = tahap.length;
  let i = mundur ? Math.max(total - 1, 0) : 0;
  let info = null;
  let pertanyaan = null;

  function perbarui() {
    if (!total) return;
    info.textContent = `Tahap ${i + 1} dari ${total}`;
    pertanyaan.innerHTML = teksBarisHTML(tahap[i].pertanyaan);
  }

  return {
    label: 'Latihan',
    judul: l.judul ?? 'Latihan',
    html: `
      <details class="kotak-soal" open>
        <summary>Soal</summary>
        <div class="kotak-soal-isi">${visualHTML(l.visual)}${teksHTML(l.soal)}</div>
      </details>
      <p class="tahap-info" data-info></p>
      <p class="latihan-pertanyaan" data-pertanyaan></p>
      ${chatPanelHTML()}`,
    pasang(root) {
      info = root.querySelector('[data-info]');
      pertanyaan = root.querySelector('[data-pertanyaan]');
      perbarui();
      pasangChatPanel(root, () => ({
        soal: String(l.soal ?? ''),
        pertanyaan: String(tahap[i]?.pertanyaan ?? ''),
      }));
    },
    lanjut() {
      if (i >= total - 1) return false;
      i += 1;
      perbarui();
      return true;
    },
    kembali() {
      if (i <= 0) return false;
      i -= 1;
      perbarui();
      return true;
    },
    sisa: () => Math.max(total - 1 - i, 0),
  };
}
