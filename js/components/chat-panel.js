// Panel "Tanya Pembimbing" untuk layar latihan modul.
// TIDAK boleh dipakai di layar tes (pretest/posttest) — CLAUDE.md bagian 7.
// Panel muncul di bawah soal (soal tetap terlihat), siswa yang membuka/menutupnya sendiri.
import { esc } from '../dom.js';
import { pecahanHTML } from './fraction.js';
import { tanyaPembimbing } from '../chat-api.js';

export function chatPanelHTML() {
  return `
    <section class="chat" aria-label="Tanya pembimbing">
      <button type="button" class="btn btn-secondary btn-block" data-chat-buka
              aria-expanded="false" aria-controls="chat-panel">Tanya Pembimbing</button>
      <div id="chat-panel" class="chat-panel" hidden>
        <p class="chat-info">Tulis bagian yang membuatmu bingung. Pembimbing membantumu berpikir, tidak memberi jawaban.</p>
        <ol class="chat-log" aria-live="polite" data-chat-log></ol>
        <p class="chat-galat" role="alert" data-chat-galat hidden></p>
        <form class="chat-form" data-chat-form>
          <label for="chat-input" class="sr-only">Pesan untuk pembimbing</label>
          <textarea id="chat-input" rows="2" maxlength="1000" placeholder="Tulis pertanyaanmu…"></textarea>
          <button type="submit" class="btn btn-primary">Kirim</button>
        </form>
      </div>
    </section>`;
}

// Balasan ditampilkan sebagai teks polos: baris baru → <br>, pecahan angka (3/4) → pecahan bertingkat.
function balasanHTML(teks) {
  return esc(teks)
    .replace(/\b(\d+)\/(\d+)\b/g, (_, a, b) => pecahanHTML(a, b))
    .replace(/\n/g, '<br>');
}

function itemHTML(peran, isi) {
  const nama = peran === 'siswa' ? 'Kamu' : 'Pembimbing';
  const badan = peran === 'siswa' ? esc(isi).replace(/\n/g, '<br>') : balasanHTML(isi);
  return `<li class="chat-msg chat-${peran}"><span class="chat-nama">${nama}</span><p>${badan}</p></li>`;
}

// root: elemen yang memuat chatPanelHTML(); ambilKonteks(): { soal, pertanyaan } saat ini.
export function pasangChatPanel(root, ambilKonteks) {
  const tombolBuka = root.querySelector('[data-chat-buka]');
  const panel = root.querySelector('#chat-panel');
  const log = root.querySelector('[data-chat-log]');
  const galat = root.querySelector('[data-chat-galat]');
  const form = root.querySelector('[data-chat-form]');
  const input = form.querySelector('textarea');
  const tombolKirim = form.querySelector('button');
  const riwayat = [];
  let sibuk = false;

  tombolBuka.addEventListener('click', () => {
    const buka = panel.hidden;
    panel.hidden = !buka;
    tombolBuka.setAttribute('aria-expanded', String(buka));
    tombolBuka.textContent = buka ? 'Tutup Pembimbing' : 'Tanya Pembimbing';
    if (buka) input.focus();
  });

  // Enter = kirim, Shift+Enter = baris baru.
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isi = input.value.trim();
    if (!isi || sibuk) return;

    sibuk = true;
    galat.hidden = true;
    input.value = '';
    input.disabled = true;
    tombolKirim.disabled = true;
    riwayat.push({ peran: 'siswa', isi });
    log.insertAdjacentHTML('beforeend', itemHTML('siswa', isi));
    log.insertAdjacentHTML('beforeend', '<li class="chat-msg chat-menunggu" data-menunggu>Pembimbing sedang menulis…</li>');

    const hasil = await tanyaPembimbing(riwayat, ambilKonteks());

    log.querySelector('[data-menunggu]')?.remove();
    if (hasil.ok) {
      riwayat.push({ peran: 'pembimbing', isi: hasil.balasan });
      log.insertAdjacentHTML('beforeend', itemHTML('pembimbing', hasil.balasan));
    } else {
      // Gagal: tarik kembali pesan siswa, kembalikan ke kolom ketik, tampilkan pesan ramah.
      riwayat.pop();
      log.lastElementChild?.remove();
      input.value = isi;
      galat.textContent = hasil.galat;
      galat.hidden = false;
    }
    sibuk = false;
    input.disabled = false;
    tombolKirim.disabled = false;
    input.focus();
    log.lastElementChild?.scrollIntoView({ block: 'nearest' });
  });
}
